/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/** Angular Imports */
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { ClientsService } from 'app/clients/clients.service';
import { ConfirmationDialogComponent } from 'app/shared/confirmation-dialog/confirmation-dialog.component';
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatCard, MatCardTitle, MatCardContent, MatCardActions } from '@angular/material/card';
import { NgClass } from '@angular/common';
import { MatDivider } from '@angular/material/divider';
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
import { StatusLookupPipe } from '../../../../pipes/status-lookup.pipe';
import { DateFormatPipe } from '../../../../pipes/date-format.pipe';
import { FormatNumberPipe } from '../../../../pipes/format-number.pipe';
import { catchError, finalize } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';

/**
- View Charge component.
 */
@Component({
  selector: 'mifosx-view-charge',
  templateUrl: './view-charge.component.html',
  styleUrls: ['./view-charge.component.scss'],
  imports: [
    ...STANDALONE_SHARED_IMPORTS,
    FaIconComponent,
    MatCardTitle,
    NgClass,
    MatDivider,
    MatTable,
    MatColumnDef,
    MatHeaderCellDef,
    MatHeaderCell,
    MatCellDef,
    MatCell,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRowDef,
    MatRow,
    StatusLookupPipe,
    DateFormatPipe,
    FormatNumberPipe
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewChargeComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private clientService = inject(ClientsService);
  private dialog = inject(MatDialog);
  private translateService = inject(TranslateService);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  /** Charge Data. */
  chargeData: any;
  /** Mat Table Column defs. */
  viewChargeTableColumns: string[] = [
    'id',
    'officeName',
    'type',
    'transactionDate',
    'amount',
    'actions'
  ];
  undoingTransactionIds = new Set<string>();
  /**
- Retrieves the selected job data from `resolve`.
- @param {ActivatedRoute} route Activated Route.
- @param {Router} router Router for navigation.
   */
  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: { clientChargeData: any }) => {
      this.chargeData = data.clientChargeData;
    });
  }

  /**
- Waive Charge with confirmation.
   */
  waiveCharge() {
    const waiveChargeDialogRef = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        heading: this.translateService.instant('labels.buttons.Waive Charge'),
        dialogContext: 'Are you sure you want to waive this charge'
      }
    });
    waiveChargeDialogRef.afterClosed().subscribe((response: any) => {
      if (response?.confirm) {
        const waiveChargeObj = { clientId: this.chargeData.clientId, resourceType: this.chargeData.id };
        this.clientService.waiveClientCharge(waiveChargeObj).subscribe(() => {
          this.getChargeData();
        });
      }
    });
  }

  /**
- Undo Transaction.
   */
  undoTransaction(transactionId: any) {
    const idStr = transactionId?.toString();
    if (!idStr || this.undoingTransactionIds.has(idStr)) {
      return;
    }

    const undoDialogRef = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        heading: this.translateService.instant('labels.buttons.Undo'),
        dialogContext: 'Are you sure you want to undo this transaction?'
      }
    });

    undoDialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response: any) => {
        if (response?.confirm) {
          this.undoingTransactionIds.add(idStr);
          this.cdr.markForCheck();

          const transactionData = {
            clientId: this.chargeData.clientId.toString(),
            transactionId
          };

          this.clientService
            .undoTransaction(transactionData)
            .pipe(
              catchError(() => EMPTY),
              finalize(() => {
                this.undoingTransactionIds.delete(idStr);
                this.cdr.markForCheck();
              }),
              takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(() => {
              this.getChargeData();
            });
        }
      });
  }

  /**
- Get Charge Data.
   */
  getChargeData() {
    this.clientService
      .getSelectedChargeData(this.chargeData.clientId, this.chargeData.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data: any) => {
        this.chargeData = data;

        // Trigger change detection for OnPush component
        this.cdr.markForCheck();
      });
  }
  /**
- Delete Charge with confirmation.
   */
  deleteCharge() {
    const deleteChargeDialogRef = this.dialog.open(DeleteDialogComponent, {
      data: { deleteContext: `charge with id: ${this.chargeData.id}` }
    });
    deleteChargeDialogRef.afterClosed().subscribe((response: any) => {
      if (response?.delete) {
        this.clientService.deleteCharge(this.chargeData.clientId, this.chargeData.id).subscribe(() => {
          this.router.navigate([
            '../../clients',
            this.chargeData.clientId,
            'general'
          ]);
        });
      }
    });
  }
}
