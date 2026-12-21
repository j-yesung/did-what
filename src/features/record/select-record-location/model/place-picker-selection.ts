export type PlacePickerSelectionState = {
  addQueued: boolean;
  error?: string;
  pending: ReadonlySet<string>;
};

export type PlacePickerSelectionAction =
  | { type: "request"; key: string }
  | { type: "cancel"; key: string }
  | { type: "settle"; error?: string; key: string }
  | { type: "queueAdd" }
  | { type: "addDone"; error?: string }
  | { type: "setError"; error?: string };

export const INITIAL_PLACE_PICKER_SELECTION: PlacePickerSelectionState = { addQueued: false, pending: new Set() };

const withoutKey = (pending: ReadonlySet<string>, key: string) => {
  const next = new Set(pending);
  next.delete(key);
  return next;
};

export const reducePlacePickerSelection = (
  state: PlacePickerSelectionState,
  action: PlacePickerSelectionAction,
): PlacePickerSelectionState => {
  switch (action.type) {
    case "request":
      return { ...state, error: undefined, pending: new Set(state.pending).add(action.key) };
    case "cancel":
      return state.pending.has(action.key) ? { ...state, pending: withoutKey(state.pending, action.key) } : state;
    case "settle":
      return { ...state, error: action.error ?? state.error, pending: withoutKey(state.pending, action.key) };
    case "queueAdd":
      return { ...state, addQueued: true };
    case "addDone":
      return { ...state, addQueued: false, error: action.error };
    case "setError":
      return { ...state, error: action.error };
  }
};

export const isQueuedAddReady = (state: PlacePickerSelectionState) => state.addQueued && state.pending.size === 0;
