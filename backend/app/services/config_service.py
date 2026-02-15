"""Config service - loads settings from app_settings table with caching."""
from typing import Any, Optional
import json
from app.database import get_supabase


class ConfigService:
    """Load configuration from app_settings table."""
    
    _cache: dict = {}
    _cache_ttl_seconds = 300
    
    @classmethod
    def _load_from_db(cls, key: Optional[str] = None, category: Optional[str] = None) -> dict:
        """Load settings from database."""
        supabase = get_supabase()
        query = supabase.table("app_settings").select("key, value, is_secret")
        
        if key:
            result = query.eq("key", key).execute()
        elif category:
            result = query.eq("category", category).execute()
        else:
            result = query.execute()
        
        settings = {}
        for row in result.data:
            val = row.get("value")
            if isinstance(val, str):
                try:
                    val = json.loads(val) if val.startswith(('{', '[')) else val
                except json.JSONDecodeError:
                    pass
            settings[row["key"]] = val
        return settings
    
    @classmethod
    def get(cls, key: str, default: Any = None) -> Any:
        """Get a single setting value."""
        if key in cls._cache:
            return cls._cache[key]
        settings = cls._load_from_db(key=key)
        value = settings.get(key, default)
        cls._cache[key] = value
        return value
    
    @classmethod
    def get_category(cls, category: str, include_secrets: bool = False) -> dict:
        """Get all settings in a category."""
        supabase = get_supabase()
        query = supabase.table("app_settings").select("key, value, is_secret").eq("category", category)
        result = query.execute()
        
        settings = {}
        for row in result.data:
            if row.get("is_secret") and not include_secrets:
                settings[row["key"]] = "***"
            else:
                val = row.get("value")
                if isinstance(val, str):
                    try:
                        val = json.loads(val) if val and val[0] in '{"[' else val
                    except json.JSONDecodeError:
                        pass
                settings[row["key"]] = val
        return settings
    
    @classmethod
    def get_public(cls) -> dict:
        """Get all non-secret settings for public API."""
        supabase = get_supabase()
        result = supabase.table("app_settings").select("key, value").eq("is_secret", False).execute()
        
        settings = {}
        for row in result.data:
            val = row.get("value")
            if isinstance(val, str):
                try:
                    val = json.loads(val) if val and val[0] in '{"[' else val
                except json.JSONDecodeError:
                    pass
            settings[row["key"]] = val
        return settings
    
    @classmethod
    def set(cls, key: str, value: Any) -> None:
        """Update a setting and invalidate cache."""
        from datetime import datetime
        supabase = get_supabase()
        if isinstance(value, (dict, list)):
            value_json = json.dumps(value)
        else:
            value_json = json.dumps(str(value))
        
        supabase.table("app_settings").update({
            "value": value_json,
            "updated_at": datetime.utcnow().isoformat()
        }).eq("key", key).execute()
        if key in cls._cache:
            del cls._cache[key]
    
    @classmethod
    def invalidate(cls, key: Optional[str] = None) -> None:
        """Invalidate cache for key or all."""
        if key:
            cls._cache.pop(key, None)
        else:
            cls._cache.clear()
