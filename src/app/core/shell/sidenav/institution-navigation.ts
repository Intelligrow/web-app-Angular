/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { OrganizationType } from 'app/login/tenant-branding.service';
import { reportMenuLinks } from 'app/reports/report-menu-links';

interface NavigationLink {
  label: string;
  icon: string;
  route?: string;
  permission?: string | string[];
  requiresRecordSelection?: boolean;
}

interface NavigationModule {
  id: string;
  label: string;
  icon: string;
}

type NavigationSection = NavigationModule &
  (
    | { links: NavigationLink[]; route?: never; permission?: never }
    | { route: string; permission: string | string[]; links?: never }
  );

const extract = (key: string) => key;

const tasks: NavigationLink = {
  label: extract('labels.menus.Task Management'),
  icon: 'assignment',
  route: '/checker-inbox-and-tasks/checker-inbox',
  permission: [
    'ALL_FUNCTIONS_READ',
    'READ_MAKERCHECKER',
    'APPROVE_LOAN',
    'APPROVE_LOAN_CHECKER'
  ]
};

const loanSearch: NavigationLink = {
  label: extract('labels.menus.Customer Search'),
  icon: 'search',
  route: '/clients',
  permission: 'READ_CLIENT'
};

const individualLoan: NavigationLink = {
  label: extract('labels.menus.Individual Loan Application'),
  icon: 'person',
  route: '/clients',
  permission: 'READ_CLIENT',
  requiresRecordSelection: true
};

const origination: NavigationSection = {
  id: 'los',
  label: extract('labels.menus.LOS'),
  icon: 'description',
  links: [
    tasks,
    { label: extract('labels.menus.Leads Management'), icon: 'person_search' },
    loanSearch,
    {
      label: extract('labels.menus.New Customer'),
      icon: 'person_add',
      route: '/clients/create',
      permission: 'CREATE_CLIENT'
    },
    { ...individualLoan, label: extract('labels.menus.Loan Applications'), icon: 'description' },
    { label: extract('labels.menus.Credit Assessment'), icon: 'verified_user' },
    {
      label: extract('labels.menus.Loan Approvals'),
      icon: 'task_alt',
      route: '/checker-inbox-and-tasks/loan-approval',
      permission: 'READ_LOAN'
    },
    {
      label: extract('labels.menus.Disbursements'),
      icon: 'payments',
      route: '/checker-inbox-and-tasks/loan-disbursal',
      permission: 'READ_LOAN'
    }
  ]
};

const microfinanceOrigination: NavigationSection = {
  ...origination,
  links: origination.links.flatMap((link) => {
    if (link.label === 'labels.menus.Loan Applications') {
      return [
        {
          label: extract('labels.buttons.Group Loan Application'),
          icon: 'groups',
          route: '/groups',
          permission: 'READ_GROUP',
          requiresRecordSelection: true
        },
        individualLoan
      ];
    }
    return link.label === 'labels.menus.New Customer' ? [] : [link];
  })
};

const servicing: NavigationSection = {
  id: 'lms',
  label: extract('labels.menus.LMS'),
  icon: 'account_balance',
  route: '/loans',
  permission: 'READ_LOAN'
};

const savingsAccounts = {
  label: extract('labels.heading.Savings Accounts'),
  icon: 'savings',
  route: '/clients',
  permission: 'READ_CLIENT',
  requiresRecordSelection: true
} satisfies NavigationLink;

const savings: NavigationSection = {
  id: 'savings',
  label: extract('labels.menus.Savings'),
  icon: 'savings',
  route: savingsAccounts.route,
  permission: savingsAccounts.permission
};

const deposits: NavigationSection = {
  id: 'savings',
  label: extract('labels.menus.Savings & Deposits'),
  icon: 'savings',
  links: [
    savingsAccounts,
    { label: extract('labels.menus.Current Accounts'), icon: 'account_balance_wallet' },
    { ...savingsAccounts, label: extract('labels.menus.Fixed Deposits'), icon: 'lock' },
    { ...savingsAccounts, label: extract('labels.menus.Recurring Deposits'), icon: 'event_repeat' },
    { ...savingsAccounts, label: extract('labels.menus.Account Transactions'), icon: 'swap_horiz' },
    { label: extract('labels.menus.Interest Processing'), icon: 'percent' },
    { label: extract('labels.menus.Account Statements'), icon: 'receipt_long' }
  ]
};

const pigmy: NavigationSection = {
  id: 'pigmy',
  label: extract('labels.menus.Pigmy'),
  icon: 'savings',
  links: []
};

const reports: NavigationSection = {
  id: 'reports',
  label: extract('labels.menus.Reports'),
  icon: 'bar_chart',
  links: reportMenuLinks
};

const accounting: NavigationSection = {
  id: 'accounting',
  label: extract('labels.menus.Accounting'),
  icon: 'account_balance_wallet',
  route: '/accounting',
  permission: [
    'READ_JOURNALENTRY',
    'READ_GLACCOUNT',
    'READ_GLCLOSURE',
    'READ_ACCOUNTINGRULE',
    'READ_PROVISIONINGCRITERIA'
  ]
};

export const institutionNavigation: Record<OrganizationType, NavigationSection[]> = {
  NBFC: [
    origination,
    servicing,
    reports,
    accounting
  ],
  MFI: [
    microfinanceOrigination,
    servicing,
    savings,
    reports,
    accounting
  ],
  BANK: [
    origination,
    servicing,
    deposits,
    pigmy,
    reports,
    accounting
  ],
  SMALL_INSTITUTION: [
    origination,
    servicing,
    reports,
    accounting
  ]
};
