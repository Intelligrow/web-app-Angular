/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle
} from '@angular/material/dialog';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';

export interface ClientApprovalError {
  client?: { id: number; displayName: string };
  messages: string[];
}

@Component({
  selector: 'mifosx-client-approval-errors-dialog',
  imports: [
    ...STANDALONE_SHARED_IMPORTS,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose
  ],
  template: `
    <h1 mat-dialog-title>{{ 'labels.text.Client approval failed' | translate: { count: data.length } }}</h1>
    <div mat-dialog-content>
      @for (entry of data; track $index) {
        <section>
          @if (entry.client) {
            <h3>{{ entry.client.displayName }} (ID: {{ entry.client.id }})</h3>
          }
          <ul>
            @for (message of entry.messages; track $index) {
              <li>{{ message }}</li>
            }
          </ul>
        </section>
      }
    </div>
    <mat-dialog-actions align="end">
      <button mat-raised-button mat-dialog-close>{{ 'labels.buttons.Close' | translate }}</button>
    </mat-dialog-actions>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ClientApprovalErrorsDialogComponent {
  readonly data = inject<ClientApprovalError[]>(MAT_DIALOG_DATA);
}
