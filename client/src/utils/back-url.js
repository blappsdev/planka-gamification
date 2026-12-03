/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

import Paths from '../constants/Paths';

const PARAM_NAME = 'backUrl';

// Only same-origin, app-relative paths are allowed, so the parameter can't be
// abused as an open redirect (e.g. "//evil.com" or "https://evil.com").
const isSafeBackUrl = (value) =>
  typeof value === 'string' &&
  value.startsWith('/') &&
  !value.startsWith('//') &&
  !value.startsWith('/\\') &&
  value !== Paths.LOGIN &&
  !value.startsWith(`${Paths.LOGIN}?`) &&
  !value.startsWith(`${Paths.LOGIN}#`);

export const buildLoginUrl = (backUrl) => {
  if (!isSafeBackUrl(backUrl) || backUrl === Paths.ROOT) {
    return Paths.LOGIN;
  }

  return `${Paths.LOGIN}?${new URLSearchParams({ [PARAM_NAME]: backUrl })}`;
};

export const getBackUrl = (search) => {
  const value = new URLSearchParams(search).get(PARAM_NAME);
  return isSafeBackUrl(value) ? value : null;
};
