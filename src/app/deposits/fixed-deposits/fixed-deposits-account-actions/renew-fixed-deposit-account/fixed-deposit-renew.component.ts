/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SettingsService } from 'app/settings/settings.service';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';
import { FixedDepositsService } from '../../fixed-deposits.service';
import { Dates } from 'app/core/utils/dates';

/** Fixed Deposit account renewal form. */
@Component({
  selector: 'mifosx-fixed-deposit-renew',
  templateUrl: './fixed-deposit-renew.component.html',
  styleUrls: ['./fixed-deposit-renew.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [...STANDALONE_SHARED_IMPORTS]
})
export class FixedDepositRenewComponent {
  private formBuilder = inject(UntypedFormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private settingsService = inject(SettingsService);
  private fixedDepositsService = inject(FixedDepositsService);
  private dateUtils = inject(Dates);

  /** Fixed Deposit account identifier. */
  accountId = this.route.parent?.snapshot.paramMap.get('fixedDepositAccountId');
  /** Transaction date limits. */
  minDate = new Date(2000, 0, 1);
  maxDate = this.settingsService.businessDate;
  /** Renewal form. */
  renewalForm: UntypedFormGroup = this.formBuilder.group({
    transactionDate: [
      this.settingsService.businessDate,
      Validators.required
    ],
    amount: [
      null,
      [
        Validators.required,
        Validators.min(0.01)
      ]
    ]
  });

  submit() {
    if (!this.renewalForm.valid || !this.accountId) {
      return;
    }

    const dateFormat = this.settingsService.dateFormat;
    const renewalData = {
      ...this.renewalForm.value,
      transactionDate: this.dateUtils.formatDate(this.renewalForm.value.transactionDate, dateFormat),
      locale: this.settingsService.language.code,
      dateFormat
    };

    this.fixedDepositsService.renewFixedDepositAccount(this.accountId, renewalData).subscribe(() => {
      this.router.navigate(['../../'], { relativeTo: this.route });
    });
  }
}
