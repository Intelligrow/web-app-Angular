/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/** Angular Imports */
import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { GroupsService } from '../groups.service';

@Injectable()
export class GroupSummaryResolver {
  private groupsService = inject(GroupsService);

  resolve(route: ActivatedRouteSnapshot): Observable<any> {
    const groupId = route.parent?.paramMap.get('groupId');

    if (!groupId) {
      return of([]);
    }

    return this.groupsService.getGroupSummary(groupId).pipe(
      catchError((error) => {
        console.error('Failed to load Group Summary:', error);
        return of([]);
      })
    );
  }
}
