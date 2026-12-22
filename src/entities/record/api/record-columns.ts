const RECORD_REGION_COLUMNS =
  "record_regions(region_code, region_name, region_label, region_latitude, region_longitude, selected_directly)";

export const RECORD_DETAIL_COLUMNS = `id, activity, category, memo, weather, recorded_at, recorded_until, region_code, region_label, author:account_members!records_owner_author_member_fkey(id, name, avatar_id), ${RECORD_REGION_COLUMNS}, record_places(place:places(id, name, address, saved_at, category_group_code, category_name, latitude, longitude, region_code, region_name)), record_comments(count)`;

export const RECORD_LOCATION_COLUMNS = `id, activity, category, weather, recorded_at, recorded_until, created_at, region_code, ${RECORD_REGION_COLUMNS}, record_places(place:places(id, name, latitude, longitude)), record_comments(count)`;
