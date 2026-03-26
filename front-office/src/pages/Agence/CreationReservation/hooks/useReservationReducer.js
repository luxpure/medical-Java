const deepMerge = (target, source) => {
  const output = { ...target };

  Object.keys(source).forEach(key => {
    if (
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      source[key] !== null
    ) {
      output[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      output[key] = source[key];
    }
  });

  return output;
};

export const ACTIONS = {
  UPDATE: "UPDATE",
  SET_ALL: "SET_ALL",
  RESET: "RESET",
};

export const reservationReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.UPDATE:
      return deepMerge(state, action.payload);

    case ACTIONS.SET_ALL:
      return { ...action.payload };

    case ACTIONS.RESET:
      return action.payload;

    default:
      return state;
  }
};
