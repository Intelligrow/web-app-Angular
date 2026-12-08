/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

const extract = (key: string) => key;

export const reportMenuLinks = [
  { label: extract('labels.menus.All'), route: '/reports', icon: 'list', permission: 'READ_REPORT' },
  { label: extract('labels.menus.Clients'), route: '/reports/Client', icon: 'people', permission: 'READ_REPORT' },
  { label: extract('labels.menus.Loans'), route: '/reports/Loan', icon: 'description', permission: 'READ_REPORT' },
  { label: extract('labels.menus.Savings'), route: '/reports/Savings', icon: 'savings', permission: 'READ_REPORT' },
  { label: extract('labels.menus.Funds'), route: '/reports/Fund', icon: 'payments', permission: 'READ_REPORT' },
  {
    label: extract('labels.menus.Accounting'),
    route: '/reports/Accounting',
    icon: 'account_balance_wallet',
    permission: 'READ_REPORT'
  }
];
