/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { MatCardHeader, MatCardSubtitle, MatCardTitle } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow,
  MatRowDef,
  MatTable
} from '@angular/material/table';
import { DataDumpFileData, SystemService } from '../system.service';
import { SettingsService } from '../../settings/settings.service';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';

@Component({
  selector: 'mifosx-data-dump',
  templateUrl: './data-dump.component.html',
  styleUrls: ['./data-dump.component.scss'],
  imports: [
    ...STANDALONE_SHARED_IMPORTS,
    MatCardHeader,
    MatCardTitle,
    MatCardSubtitle,
    MatIcon,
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
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DataDumpComponent implements OnInit {
  private systemService = inject(SystemService);
  private settingsService = inject(SettingsService);
  private changeDetectorRef = inject(ChangeDetectorRef);

  dumps: DataDumpFileData[] = [];
  displayedColumns: string[] = [
    'displayName',
    'actions'
  ];
  loading = false;
  creating = false;
  downloadingFile: string | null = null;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDumps();
  }

  loadDumps(): void {
    this.loading = true;
    this.errorMessage = '';
    this.systemService.getDataDumps(this.tenantId).subscribe({
      next: (dumps) => {
        this.dumps = dumps;
        this.loading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'labels.text.Unable to load data dumps';
        this.changeDetectorRef.markForCheck();
      }
    });
  }

  createDump(): void {
    this.creating = true;
    this.errorMessage = '';
    this.systemService.createDataDump(this.tenantId).subscribe({
      next: () => {
        this.creating = false;
        this.loadDumps();
      },
      error: () => {
        this.creating = false;
        this.errorMessage = 'labels.text.Unable to create data dump';
        this.changeDetectorRef.markForCheck();
      }
    });
  }

  downloadDump(fileName: string): void {
    this.downloadingFile = fileName;
    this.errorMessage = '';
    this.systemService.downloadDataDump(fileName).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(url);
        this.downloadingFile = null;
        this.changeDetectorRef.markForCheck();
      },
      error: () => {
        this.downloadingFile = null;
        this.errorMessage = 'labels.text.Unable to download data dump';
        this.changeDetectorRef.markForCheck();
      }
    });
  }

  get tenantId(): string {
    return this.settingsService.tenantIdentifier || 'default';
  }
}
