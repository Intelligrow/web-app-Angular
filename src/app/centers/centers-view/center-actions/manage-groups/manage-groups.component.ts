/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/** Angular Imports */
import { ChangeDetectionStrategy, Component, AfterViewInit, ChangeDetectorRef, inject } from '@angular/core';
import { UntypedFormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

/** Custom Dialogs */
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';

/** Custom Services */
import { CentersService } from 'app/centers/centers.service';
import { GroupsService } from 'app/groups/groups.service';
import { MatDialog } from '@angular/material/dialog';
import { MatAutocompleteTrigger, MatAutocomplete, MatOption } from '@angular/material/autocomplete';
import { MatIconButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatListSubheaderCssMatStyler, MatNavList } from '@angular/material/list';
import { MatLine } from '@angular/material/grid-list';
import { STANDALONE_SHARED_IMPORTS } from 'app/standalone-shared.module';

@Component({
  selector: 'mifosx-manage-groups',
  templateUrl: './manage-groups.component.html',
  styleUrls: ['./manage-groups.component.scss'],
  imports: [
    ...STANDALONE_SHARED_IMPORTS,
    MatAutocompleteTrigger,
    MatAutocomplete,
    MatIconButton,
    FaIconComponent,
    MatListSubheaderCssMatStyler,
    MatNavList,
    MatLine
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ManageGroupsComponent implements AfterViewInit {
  private route = inject(ActivatedRoute);
  private centersService = inject(CentersService);
  private groupsService = inject(GroupsService);
  private cdr = inject(ChangeDetectorRef);
  dialog = inject(MatDialog);

  /** Center Data */
  centerData: any;
  /** Group data. */
  groupsData: any = [];
  /** Group Members. */
  groupMembers: any[] = [];
  /** GroupChoice. */
  groupChoice = new UntypedFormControl('');

  /**
   * Fetches center action data from `resolve`
   * @param {ActivatedRoute} route Activated Route
   * @param {CentersService} centersService Centers Service
   * @param {GroupsService} groupsService Groups Service
   * @param {MatDialog} dialog Mat Dialog
   */
  constructor() {
    this.route.data.subscribe((data: { centersActionData: any }) => {
      this.centerData = data.centersActionData;
      this.groupMembers = data.centersActionData.groupMembers;
    });
  }

  /**
   * Subscribes to Groups search filter:
   */
  ngAfterViewInit() {
    this.groupChoice.valueChanges.subscribe((value: string) => {
      if (value.length >= 2) {
        this.groupsService
          .getFilteredGroups('name', 'ASC', value, this.centerData.officeId, 'true')
          .subscribe((data: any) => {
            this.groupsData = data;
          });
      }
    });
  }

  /**
   * Add group.
   */
  addGroup() {
    const selectedGroup = this.groupChoice.value;

    if (!selectedGroup?.id) {
      return;
    }

    if (this.groupMembers.some((member) => member.id === selectedGroup.id)) {
      return;
    }

    this.centersService
      .executeCenterActionCommand(this.centerData.id, 'associateGroups', {
        groupMembers: [selectedGroup.id]
      })
      .subscribe(() => {
        this.groupMembers = [
          ...this.groupMembers,
          selectedGroup
        ];
        this.cdr.markForCheck();
      });
  }

  /**
   * Remove group.
   * @param index Group's array index.
   */
  removeGroup(index: number, group: any) {
    const removeMemberDialogRef = this.dialog.open(DeleteDialogComponent, {
      data: { deleteContext: `group member: ${group.name}` }
    });

    removeMemberDialogRef.afterClosed().subscribe((response: any) => {
      if (response?.delete) {
        this.centersService
          .executeCenterActionCommand(this.centerData.id, 'disassociateGroups', {
            groupMembers: [group.id]
          })
          .subscribe(() => {
            this.groupMembers = this.groupMembers.filter((_, memberIndex) => memberIndex !== index);
            this.cdr.markForCheck();
          });
      }
    });
  }

  /**
   * Displays Group name in form control input.
   * @param {any} group Group data.
   * @returns {string} Group name if valid otherwise undefined.
   */
  displayGroup(group: any): string | undefined {
    return group ? group.name : undefined;
  }
}
