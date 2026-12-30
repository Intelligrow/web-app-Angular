/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { DateFormatPipe } from 'app/pipes/date-format.pipe';
import { FormatNumberPipe } from 'app/pipes/format-number.pipe';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';

@Component({
  selector: 'mifosx-renewal-history-tab',
  templateUrl: './renewal-history-tab.component.html',
  imports: [
    ...STANDALONE_SHARED_IMPORTS,
    MatTableModule,
    DateFormatPipe,
    FormatNumberPipe
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RenewalHistoryTabComponent {
  private route = inject(ActivatedRoute);

  readonly displayedColumns = [
    'renewalCycle',
    'period',
    'activationDate',
    'maturityDate',
    'closeDate',
    'principalAmount',
    'amount',
    'closeAmount',
    'interestAmount',
    'preMatureInterestRate',
    'interestRate'
  ];
  history: any[] = [];

  constructor() {
    this.route.parent.data.subscribe((data: { fixedDepositsAccountData: any }) => {
      this.history = data.fixedDepositsAccountData.history ?? [];
    });
  }
}
