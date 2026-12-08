/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { institutionNavigation } from './institution-navigation';

describe('institution navigation', () => {
  it.each([
    [
      'NBFC',
      [
        'los',
        'lms',
        'reports',
        'accounting'
      ]
    ],
    [
      'MFI',
      [
        'los',
        'lms',
        'savings',
        'reports',
        'accounting'
      ]
    ],
    [
      'BANK',
      [
        'los',
        'lms',
        'savings',
        'pigmy',
        'reports',
        'accounting'
      ]
    ],
    [
      'SMALL_INSTITUTION',
      [
        'los',
        'lms',
        'reports',
        'accounting'
      ]
    ]
  ] as const)('keeps the module order and LOS task link for %s', (type, sectionIds) => {
    const sections = institutionNavigation[type];

    expect(sections.map((section) => section.id)).toEqual(sectionIds);
    expect(sections.find((section) => section.id === 'los')?.links).toContainEqual(
      expect.objectContaining({ label: 'labels.menus.Task Management' })
    );
  });

  it('opens client selection directly from MFI Savings', () => {
    const savings = institutionNavigation.MFI.find((section) => section.id === 'savings');

    expect(savings).toMatchObject({ label: 'labels.menus.Savings', route: '/clients', permission: 'READ_CLIENT' });
    expect(savings?.links).toBeUndefined();
  });

  it('keeps the Bank deposit dropdown without a task link', () => {
    const deposits = institutionNavigation.BANK.find((section) => section.id === 'savings');

    expect(deposits?.links?.map((link) => link.label)).toEqual([
      'labels.heading.Savings Accounts',
      'labels.menus.Current Accounts',
      'labels.menus.Fixed Deposits',
      'labels.menus.Recurring Deposits',
      'labels.menus.Account Transactions',
      'labels.menus.Interest Processing',
      'labels.menus.Account Statements'
    ]);
  });
});
