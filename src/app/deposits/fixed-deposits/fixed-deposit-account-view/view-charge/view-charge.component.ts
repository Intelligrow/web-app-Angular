/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { SavingsService } from 'app/savings/savings.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';
import { FormDialogComponent } from 'app/shared/form-dialog/form-dialog.component';
import { FormfieldBase } from 'app/shared/form-dialog/formfield/model/formfield-base';
import { InputBase } from 'app/shared/form-dialog/formfield/model/input-base';
import { DatepickerBase } from 'app/shared/form-dialog/formfield/model/datepicker-base';
import { WaiveChargeDialogComponent } from '../custom-dialogs/waive-charge-dialog/waive-charge-dialog.component';
import { InactivateChargeDialogComponent } from '../custom-dialogs/inactivate-charge-dialog/inactivate-charge-dialog.component';
import { DateFormatPipe } from 'app/pipes/date-format.pipe';
import { FormatNumberPipe } from 'app/pipes/format-number.pipe';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';

/** Fixed deposit charge detail page. */
@Component({
  selector: 'mifosx-fixed-deposit-view-charge',
  templateUrl: './view-charge.component.html',
  styleUrls: ['./view-charge.component.scss'],
  imports: [
    ...STANDALONE_SHARED_IMPORTS,
    DateFormatPipe,
    FormatNumberPipe
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewChargeComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private savingsService = inject(SavingsService);
  private settingsService = inject(SettingsService);
  private dateUtils = inject(Dates);
  private dialog = inject(MatDialog);

  chargeData: any;

  constructor() {
    this.route.data.subscribe((data: { fixedDepositsAccountCharge: any }) => {
      this.chargeData = data.fixedDepositsAccountCharge;
    });
  }

  /** Pays the charge. */
  payCharge() {
    const formfields: FormfieldBase[] = [
      new InputBase({
        controlName: 'amount',
        label: 'Amount',
        value: this.chargeData.amount || this.chargeData.amountOrPercentage,
        type: 'number',
        required: true
      }),
      new DatepickerBase({
        controlName: 'dueDate',
        label: 'Payment Date',
        value: '',
        type: 'date',
        required: true
      })
    ];
    const dialogRef = this.dialog.open(FormDialogComponent, {
      data: { title: 'Pay Charge', layout: { addButtonText: 'Confirm' }, formfields }
    });
    dialogRef.afterClosed().subscribe((response: any) => {
      if (response?.data) {
        const dateFormat = this.settingsService.dateFormat;
        const dataObject = {
          ...response.data.value,
          dueDate: this.dateUtils.formatDate(response.data.value.dueDate, dateFormat),
          dateFormat,
          locale: this.settingsService.language.code
        };
        this.savingsService
          .executeSavingsAccountChargesCommand(this.accountId, 'paycharge', dataObject, this.chargeData.id)
          .subscribe(() => this.returnToCharges());
      }
    });
  }

  /** Waives the charge after confirmation. */
  waiveCharge() {
    const dialogRef = this.dialog.open(WaiveChargeDialogComponent, { data: { id: this.chargeData.id } });
    dialogRef.afterClosed().subscribe((response: any) => {
      if (response?.confirm) {
        this.savingsService
          .executeSavingsAccountChargesCommand(this.accountId, 'waive', {}, this.chargeData.id)
          .subscribe(() => this.returnToCharges());
      }
    });
  }

  /** Inactivates a recurring charge after confirmation. */
  inactivateCharge() {
    const dialogRef = this.dialog.open(InactivateChargeDialogComponent, { data: { id: this.chargeData.id } });
    dialogRef.afterClosed().subscribe((response: any) => {
      if (response?.confirm) {
        this.savingsService
          .executeSavingsAccountChargesCommand(this.accountId, 'inactivate', {}, this.chargeData.id)
          .subscribe(() => this.returnToCharges());
      }
    });
  }

  /** Returns whether the charge has a recurring schedule. */
  isRecurringCharge() {
    const chargeTimeType = this.chargeData.chargeTimeType.value;
    return chargeTimeType === 'Monthly Fee' || chargeTimeType === 'Annual Fee' || chargeTimeType === 'Weekly Fee';
  }

  private get accountId(): string {
    return this.route.snapshot.paramMap.get('fixedDepositAccountId')!;
  }

  private returnToCharges() {
    this.router.navigate(['../'], { relativeTo: this.route });
  }
}
