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
import { FormatNumberPipe } from 'app/pipes/format-number.pipe';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';

@Component({
  selector: 'mifosx-fd-renewal-history-tab',
  templateUrl: './fd-renewal-history-tab.component.html',
  imports: [
    ...STANDALONE_SHARED_IMPORTS,
    MatTableModule,
    FormatNumberPipe
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FdRenewalHistoryTabComponent {
  private route = inject(ActivatedRoute);

  readonly displayedColumns = [
    'fdtype',
    'reneweltype',
    'withdrawamount',
    'transactionamount',
    'fullrenewal'
  ];
  renewalHistory: any[] = [];

  constructor() {
    this.route.parent.data.subscribe((data: { fixedDepositsAccountData: any }) => {
      this.renewalHistory = data.fixedDepositsAccountData.fixedDepositRenewelData ?? [];
    });
  }
}
