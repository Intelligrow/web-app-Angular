/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { AccountTransfersService } from 'app/account-transfers/account-transfers.service';
import { ClientsService } from 'app/clients/clients.service';
import { OrganizationService } from 'app/organization/organization.service';
import { LoansService } from 'app/loans/loans.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';
import { MatCell, MatCellDef, MatColumnDef, MatRow, MatRowDef, MatTable } from '@angular/material/table';
import { MatDivider } from '@angular/material/divider';
import { MatAutocomplete, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { LoanAccountActionsBaseComponent } from '../loan-account-actions/loan-account-actions-base.component';

@Component({
  selector: 'mifosx-debit-repayment-from-savings',
  templateUrl: './debit-repayment-from-savings.component.html',
  styleUrls: ['./debit-repayment-from-savings.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ...STANDALONE_SHARED_IMPORTS,
    MatTable,
    MatColumnDef,
    MatCellDef,
    MatCell,
    MatRowDef,
    MatRow,
    MatDivider,
    MatAutocomplete,
    MatAutocompleteTrigger
  ]
})
export class DebitRepaymentFromSavingsComponent extends LoanAccountActionsBaseComponent implements OnInit {
  private fb = inject(FormBuilder);
  private transfers = inject(AccountTransfersService);
  private clientsService = inject(ClientsService);
  private organization = inject(OrganizationService);
  private loans = inject(LoansService);
  private settings = inject(SettingsService);
  private dates = inject(Dates);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);
  loan: any;
  offices: any[] = [];
  clients: any[] = [];
  private officeClients: any[] = [];
  savings: any[] = [];
  template: any;
  transactionTemplate: any;
  loading = false;
  clientSearch = this.fb.control<any>('');
  form = this.fb.group({
    debitFrom: [
      'own',
      Validators.required
    ],
    officeId: [null as number | null],
    clientId: [
      null as number | null,
      Validators.required
    ],
    savingsId: [
      null as number | null,
      Validators.required
    ],
    transactionDate: [
      this.settings.businessDate,
      Validators.required
    ],
    amount: [
      0,
      [
        Validators.required,
        Validators.min(0.01)
      ]
    ],
    description: [
      '',
      Validators.required
    ],
    closeLoanCompletely: [false]
  });

  get loanInformation(): {
    label1: string;
    value1: string;
    label2?: string;
    value2?: string;
    value2Key?: boolean;
    currencyRow?: boolean;
  }[] {
    const clientOfficeId = this.loan?.clientOfficeId ?? this.loan?.officeId;
    const clientOfficeName =
      this.loan?.officeName ?? this.offices.find((office) => Number(office.id) === Number(clientOfficeId))?.name ?? '';

    return [
      {
        label1: 'labels.inputs.Applicant',
        value1: this.loan?.clientName ?? '',
        label2: 'labels.inputs.Office',
        value2: clientOfficeName
      },
      {
        label1: 'labels.inputs.To Account',
        value1: `${this.loan?.loanProductName ?? this.loan?.product?.name ?? ''} - ${this.loan?.accountNo ?? ''}`,
        label2: 'labels.inputs.To Account Type',
        value2: 'labels.inputs.Loan Account',
        value2Key: true
      },
      {
        label1: 'labels.inputs.Currency',
        value1: this.loan?.currency?.name ?? this.loan?.currency?.code ?? '',
        currencyRow: true
      }
    ];
  }

  ngOnInit(): void {
    this.organization
      .getOffices()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res: any) => {
        this.offices = res?.pageItems ?? res ?? [];
        this.cdr.markForCheck();
      });
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const loan = this.dataObject;
      if (!loan) return;
      this.loan = loan;
      const clientOfficeId = loan.clientOfficeId ?? loan.officeId;
      this.form.patchValue({ officeId: clientOfficeId, clientId: loan.clientId });
      this.refreshTransferTemplate();
      this.loadSavings(clientOfficeId, loan.clientId);
      this.refreshTransactionTemplate();
      this.cdr.markForCheck();
    });
    this.form.controls.transactionDate.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.refreshTransactionTemplate());
    this.form.controls.closeLoanCompletely.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.refreshTransactionTemplate());
    this.form.controls.debitFrom.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((source) => {
      if (source === 'own' && this.loan) {
        const clientOfficeId = this.loan.clientOfficeId ?? this.loan.officeId;
        this.form.patchValue({ officeId: clientOfficeId, clientId: this.loan.clientId, savingsId: null });
        this.clientSearch.setValue('', { emitEvent: false });
        this.loadSavings(clientOfficeId, this.loan.clientId);
      } else {
        this.form.patchValue({ officeId: null, clientId: null, savingsId: null });
        this.clientSearch.setValue('', { emitEvent: false });
        this.clients = [];
        this.officeClients = [];
        this.savings = [];
      }
      this.refreshTransferTemplate();
    });
    this.clientSearch.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((value) => {
      const officeId = this.form.controls.officeId.value;
      if (typeof value === 'string' && this.form.controls.clientId.value !== null) {
        this.form.patchValue({ clientId: null, savingsId: null });
        this.savings = [];
      }
      if (typeof value !== 'string' || value.trim().length < 2 || officeId === null) {
        this.clients = [];
        this.cdr.markForCheck();
        return;
      }
      const query = value.trim().toLocaleLowerCase();
      this.clients = this.officeClients.filter((client) => {
        const name = String(client.displayName ?? '').toLocaleLowerCase();
        const id = String(client.id ?? '').toLocaleLowerCase();
        return name.includes(query) || id.includes(query);
      });
      this.cdr.markForCheck();
    });
  }

  officeChanged(officeId: number): void {
    this.form.patchValue({ clientId: null, savingsId: null });
    this.clientSearch.setValue('', { emitEvent: false });
    this.clients = [];
    this.officeClients = [];
    this.savings = [];
    this.clientsService
      .getFilteredClients('displayName', 'ASC', false, '', officeId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res: any) => {
        if (Number(this.form.controls.officeId.value) !== Number(officeId)) return;
        this.officeClients = res?.pageItems ?? [];
        this.cdr.markForCheck();
      });
    this.refreshTransferTemplate();
  }
  clientChanged(client: any): void {
    if (!client?.id) return;
    this.clientSearch.setValue(client, { emitEvent: false });
    this.form.patchValue({ clientId: Number(client.id), savingsId: null });
    this.loadSavings(this.form.controls.officeId.value, Number(client.id));
    this.refreshTransferTemplate();
  }

  displayClient(client: any): string | undefined {
    return client ? client.displayName : undefined;
  }
  private loadSavings(officeId: number | null, clientId: number | null): void {
    if (officeId === null || clientId === null) return;
    this.transfers
      .getLoanDebitTemplate(this.loanId, String(officeId), String(clientId))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data: any) => {
        this.template = data;
   
        this.savings = (data?.toSavingsAccountOptions ?? data?.toAccountOptions ?? data?.savingsAccounts ?? [])
          .filter((account: any) => Number(account.depositType) === 100);
        this.form.controls.savingsId.setValue(null);
        this.cdr.markForCheck();
      });
  }
  private refreshTransferTemplate(): void {
    const officeId = this.form.controls.officeId.value;
    const clientId = this.form.controls.clientId.value;
    if (officeId && clientId)
      this.transfers
        .getLoanDebitTemplate(this.loanId, String(officeId), String(clientId))
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((data: any) => {
          this.template = data;

          const accountOptions = data?.toSavingsAccountOptions ?? data?.toAccountOptions ?? data?.savingsAccounts;
          if (accountOptions) {
            this.savings = accountOptions.filter(
              (account: any) => Number(account.depositType) === 100
            );
          }
          this.cdr.markForCheck();
        });
  }
  private refreshTransactionTemplate(): void {
    if (!this.loan) return;
    const command = this.form.controls.closeLoanCompletely.value ? 'closeLoan' : 'repayment';
    this.loans
      .getLoanDebitTransactionTemplate(
        this.loanId,
        command,
        this.dates.formatDate(this.form.controls.transactionDate.value, this.settings.dateFormat)
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data: any) => {
        this.transactionTemplate = data;
        this.form.controls.amount.setValue(data?.amount ?? data?.transactionAmount ?? 0);
        this.form.controls.amount.enable({ emitEvent: false });
        this.cdr.markForCheck();
      });
  }
  save(): void {
    if (this.form.invalid || !this.loan) {
      this.form.markAllAsTouched();
      return;
    }
    const values = this.form.getRawValue();
    const date = this.dates.formatDate(values.transactionDate, this.settings.dateFormat);
    const payload = {
      locale: this.settings.language.code,
      dateFormat: this.settings.dateFormat,
      fromAccountType: 2,
      fromAccountId: values.savingsId,
      fromClientId: values.clientId,
      fromOfficeId: values.officeId,
      toAccountType: 1,
      toAccountId: Number(this.loanId),
      toClientId: this.loan.clientId,
      toOfficeId: this.loan.clientOfficeId ?? this.loan.officeId,
      transferAmount: values.amount,
      transferDescription: values.description,
      transferDate: date,
      closeLoanCompletely: values.closeLoanCompletely,
      penalInterestPortion: this.transactionTemplate?.penalInterestPortion ?? 0
    };
    this.loading = true;
    this.transfers
      .createAccountTransfer(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.gotoLoan(),
        error: () => {
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
  }
  gotoLoan(): void {
    this.gotoLoanDefaultView();
  }
}
