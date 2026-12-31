/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { SavingsService } from 'app/savings/savings.service';

/** Resolves a charge attached to a fixed deposit account. */
@Injectable()
export class FixedDepositAccountChargeResolver {
  private savingsService = inject(SavingsService);

  resolve(route: ActivatedRouteSnapshot): Observable<any> {
    const accountId = route.paramMap.get('fixedDepositAccountId');
    const chargeId = route.paramMap.get('id');
    return this.savingsService.getSavingsAccountCharge(accountId, chargeId);
  }
}
