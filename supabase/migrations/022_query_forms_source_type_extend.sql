-- Extend query_forms source_type for hot_deal_click and no_results flows
ALTER TABLE query_forms DROP CONSTRAINT IF EXISTS query_forms_source_type_check;
ALTER TABLE query_forms ADD CONSTRAINT query_forms_source_type_check
  CHECK (source_type IN (
    'enquiry', 'search', 'tour_enquiry', 'custom_trip', 'tab_visit',
    'ticket_search', 'car_search', 'hot_deal_click',
    'no_results_tour', 'no_results_hotel', 'no_results_ticket', 'no_results_car'
  ));
