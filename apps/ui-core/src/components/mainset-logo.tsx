import React from 'react';

import './mainset-logo.scss';

/**
 * The mainset lockup, as on mainset.dev: the `ms.` mark set in type (the letters in the text
 * color, the period in the brand violet) beside the "mainset" wordmark. The mark is its picture,
 * hidden from screen readers, so the home link is named "mainset", what it visibly says.
 */
const MainSetLogo = () => {
  return (
    <span className="mainset-logo">
      <span aria-hidden className="mainset-logo__mark">
        ms
        <span className="mainset-logo__dot" />
      </span>
      <span className="mainset-logo__wordmark">mainset</span>
    </span>
  );
};

export { MainSetLogo };
