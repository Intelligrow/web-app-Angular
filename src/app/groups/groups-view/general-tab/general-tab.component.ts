/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/** Angular Imports */
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import {
  MatTable,
  MatColumnDef,
  MatHeaderCellDef,
  MatHeaderCell,
  MatCellDef,
  MatCell,
  MatHeaderRowDef,
  MatHeaderRow,
  MatRowDef,
  MatRow
} from '@angular/material/table';
import { MatTooltip } from '@angular/material/tooltip';
import { StatusLookupPipe } from '../../../pipes/status-lookup.pipe';
import { AccountsFilterPipe } from '../../../pipes/accounts-filter.pipe';
import { DateFormatPipe } from '../../../pipes/date-format.pipe';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';
import { GroupsService } from '../../groups.service';

/**
 * Groups View General Tab Component.
 */
@Component({
  selector: 'mifosx-general-tab',
  templateUrl: './general-tab.component.html',
  styleUrls: ['./general-tab.component.scss'],
  imports: [
    ...STANDALONE_SHARED_IMPORTS,
    MatTable,
    MatColumnDef,
    MatHeaderCellDef,
    MatHeaderCell,
    MatCellDef,
    MatCell,
    NgClass,
    MatTooltip,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRowDef,
    MatRow,
    StatusLookupPipe,
    AccountsFilterPipe,
    DateFormatPipe
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GeneralTabComponent {
  private route = inject(ActivatedRoute);
  private groupsService = inject(GroupsService);

  /** Group's all accounts data */
  groupAccountData: any;
  /** Group's loan accounts data */
  loanAccounts: any;
  /** Group's savings accounts data */
  savingAccounts: any;
  /** GSIM Accounts */
  gsimAccounts: any;
  /** GLIM Accounts */
  glimAccounts: any;
  /** Group Summary */
  groupSummary: any;
  /** Group's Client Members */
  groupClientMembers: any;
  /** Columns to be Displayed for client members table */
  clientMemberColumns: string[] = [
    'Name',
    'Account No',
    'Office',
    'JLG Loan Application'
  ];
  /** Columns to be displayed for open loan accounts table */
  openLoansColumns: string[] = [
    'Account No',
    'Loan Account',
    'Original Loan',
    'Loan Balance',
    'Amount Paid',
    'Type',
    'Actions'
  ];
  /** Columns to be displayed for closed loan accounts table */
  closedLoansColumns: string[] = [
    'Account No',
    'Loan Account',
    'Original Loan',
    'Loan Balance',
    'Amount Paid',
    'Type',
    'Closed Date'
  ];
  /** Columns to be displayed for open savings accounts table */
  openSavingsColumns: string[] = [
    'Account No',
    'Saving Account',
    'Last Active',
    'Balance',
    'Actions'
  ];
  /** Columns to be displayed for closed accounts table */
  closedSavingsColumns: string[] = [
    'Account No',
    'Saving Account',
    'Closed Date'
  ];
  /** Columns to be displayed for GSIM Accounts Table */
  gsimAccountsColumns: string[] = [
    'GSIM Id',
    'Account Number',
    'Product',
    'Balance',
    'Status'
  ];
  /** Columns to be displayed for GLIM Accounts Table */
  glimAccountsColumns: string[] = [
    'GLIM Id',
    'Account Number',
    'Product',
    'Original Loan',
    'Status'
  ];
  /** Boolean for toggling loan accounts table */
  showClosedLoanAccounts = false;
  /** Boolean for toggling savings accounts table */
  showClosedSavingAccounts = false;

  constructor() {
    this.route.data.subscribe(
      (data: { groupAccountsData: any; groupClientMembers: any; groupSummary: any; glimData: any; gsimData: any }) => {
        this.glimAccounts = data.glimData;
        this.gsimAccounts = data.gsimData;
        this.groupAccountData = data.groupAccountsData;
        this.savingAccounts = data.groupAccountsData.savingsAccounts;
        this.loanAccounts = data.groupAccountsData.loanAccounts;
        this.groupSummary = normalizeGroupSummary(data.groupSummary);
      }
    );
    this.route.parent.data.subscribe((data: { groupViewData: any }) => {
      this.groupClientMembers = data.groupViewData.clientMembers;
    });
  }

  /**
   * Refreshes group account data from backend (for GSIM/GLIM status/balance update)
   */
  refreshAccounts(groupId: string) {
    this.groupsService.getGroupAccountsData(groupId).subscribe((data: any) => {
      this.groupAccountData = data;
      this.savingAccounts = data.savingsAccounts;
      this.loanAccounts = data.loanAccounts;
      // If GSIM/GLIM data is separate, fetch and update here as well
    });
  }

  /**
   * Toggles loan accounts table.
   */
  toggleLoanAccountsOverview() {
    this.showClosedLoanAccounts = !this.showClosedLoanAccounts;
  }

  /**
   * Toggles savings account table.
   */
  toggleSavingAccountsOverview() {
    this.showClosedSavingAccounts = !this.showClosedSavingAccounts;
  }

  /**
   * Stops the propagation to view pages.
   * @param $event Mouse Event
   */
  routeEdit($event: MouseEvent) {
    $event.stopPropagation();
  }
}

function normalizeGroupSummary(raw: any): any {
  if (!raw) {
    return null;
  }

  let item: any = Array.isArray(raw) ? raw[0] : raw;

  if (Array.isArray(item?.columnHeaders) && Array.isArray(item?.row) && item.row[0]?.row) {
    const mapped: Record<string, any> = {};
    item.columnHeaders.forEach((col: any, idx: number) => {
      const key = col?.columnName || col?.name;
      if (key) {
        mapped[key] = item.row[0].row[idx];
      }
    });
    item = mapped;
  }

  if (!item || typeof item !== 'object') {
    return null;
  }

  return {
    ...item,
    activeClientLoans:
      item.activeClientLoans ?? item.activeclientloans ?? item.ActiveClientLoans ?? item.active_client_loans ?? 0,
    activeClientBorrowers:
      item.activeClientBorrowers ??
      item.activeclientborrowers ??
      item.ActiveClientBorrowers ??
      item.active_client_borrowers ??
      0,
    overdueClientLoans:
      item.overdueClientLoans ??
      item.overdueclientloans ??
      item.activeOverdueClientLoans ??
      item.OverdueClientLoans ??
      item.overdue_client_loans ??
      0,
    activeGroupLoans:
      item.activeGroupLoans ?? item.activegrouploans ?? item.ActiveGroupLoans ?? item.active_group_loans ?? 0,
    activeGroupBorrowers:
      item.activeGroupBorrowers ??
      item.activegroupborrowers ??
      item.ActiveGroupBorrowers ??
      item.active_group_borrowers ??
      0,
    overdueGroupLoans:
      item.overdueGroupLoans ??
      item.overduegrouploans ??
      item.activeOverdueGroupLoans ??
      item.OverdueGroupLoans ??
      item.overdue_group_loans ??
      0,
    activeClients: item.activeClients ?? item.activeclients ?? item.ActiveClients ?? item.active_clients ?? 0
  };
}
