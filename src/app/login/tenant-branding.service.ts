/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/** Angular Imports */
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

/** rxjs Imports */
import { Observable, of } from 'rxjs';

export type OrganizationType = 'NBFC' | 'MFI' | 'BANK' | 'SMALL_INSTITUTION';

export interface TenantFeature {
  icon: 'shield-alt' | 'users' | 'globe' | 'chart-line' | 'money-bill' | 'handshake' | 'file-alt' | 'calendar-check';
  labelKey: string;
}

export interface TenantBranding {
  organizationType: OrganizationType;
  theme: 'nbfc' | 'mfi' | 'bank' | 'small-institution';
  shortNameKey: string;
  titleKey: string;
  subtitleKey: string;
  trustTitleKey: string;
  trustTextKey: string;
  features: TenantFeature[];
  logoUrl?: string;
  logoUrlDark?: string;
  heroImageUrl?: string;
  loginWelcomeTextKey?: string;
  LoginToYourAccountKey?: string;
}

@Injectable({ providedIn: 'root' })
export class TenantBrandingService {
  getOrganizationType(tenantId: string): OrganizationType {
    const tenant = tenantId.trim().toLowerCase();
    const configuredType = environment.tenantOrganizationTypes
      .split(',')
      .map((entry: string) => entry.split(':').map((value) => value.trim()))
      .find(
        ([
          id,
          type
        ]) => id.toLowerCase() === tenant && this.normalizeType(type)
      )?.[1];

    return this.normalizeType(configuredType ?? tenantId) ?? 'NBFC';
  }

  getTenantBranding(tenantId: string): Observable<TenantBranding> {
    return of(this.getFallbackBranding(this.getOrganizationType(tenantId)));
  }

  getFallbackBranding(type: OrganizationType): TenantBranding {
    const variants: Record<OrganizationType, TenantBranding> = {
      NBFC: {
        organizationType: 'NBFC',
        theme: 'nbfc',
        shortNameKey: 'labels.login.NBFC',
        titleKey: 'labels.login.Lending Suite',
        subtitleKey: 'labels.login.NBFC Subtitle',
        trustTitleKey: 'labels.login.Built for regulated lenders',
        trustTextKey: 'labels.login.Secure compliant and scalable',
        logoUrl: 'intelligrow-white.png',
        heroImageUrl: 'NBFC_logo.png',
        features: [
          { icon: 'money-bill', labelKey: 'labels.login.Loan Origination' },
          { icon: 'chart-line', labelKey: 'labels.login.Credit Analytics' },
          { icon: 'shield-alt', labelKey: 'labels.login.Risk Management' },
          { icon: 'globe', labelKey: 'labels.login.Portfolio Monitoring' }
        ],
        loginWelcomeTextKey: 'labels.login.NBFC Welcome Text',
        LoginToYourAccountKey: 'labels.login.LoginToYourAccount'
      },
      BANK: {
        organizationType: 'BANK',
        theme: 'bank',
        shortNameKey: 'labels.login.Bank',
        titleKey: 'labels.login.Banking Suite',
        subtitleKey: 'labels.login.Bank Subtitle',
        trustTitleKey: 'labels.login.Built for regulated lenders',
        trustTextKey: 'labels.login.Secure compliant and scalable',
        logoUrl: 'intelligrow-white.png',
        heroImageUrl: 'NBFC_logo.png',
        features: [
          { icon: 'money-bill', labelKey: 'labels.login.Loan Origination' },
          { icon: 'chart-line', labelKey: 'labels.menus.Savings & Deposits' }
        ],
        loginWelcomeTextKey: 'labels.login.Bank Welcome Text',
        LoginToYourAccountKey: 'labels.login.LoginToYourAccount'
      },
      MFI: {
        organizationType: 'MFI',
        theme: 'mfi',
        shortNameKey: 'labels.login.MFI',
        titleKey: 'labels.login.Microfinance Suite',
        subtitleKey: 'labels.login.MFI Subtitle',
        trustTitleKey: 'labels.login.Driving financial inclusion',
        trustTextKey: 'labels.login.Simple accessible and people first',
        logoUrl: 'intelligrow.png',
        heroImageUrl: 'MFI_logo.png',
        features: [
          { icon: 'users', labelKey: 'labels.login.Group Lending' },
          // { icon: 'handshake', labelKey: 'labels.login.Client Management' },
          { icon: 'money-bill', labelKey: 'labels.login.Collection Tracking' },
          { icon: 'file-alt', labelKey: 'labels.login.Impact Reports' }
        ],
        loginWelcomeTextKey: 'labels.login.MFI Welcome Text',
        LoginToYourAccountKey: 'labels.login.LoginToYourAccount'
      },
      SMALL_INSTITUTION: {
        organizationType: 'SMALL_INSTITUTION',
        theme: 'small-institution',
        shortNameKey: 'labels.login.Money Lenders',
        titleKey: 'labels.login.Suite',
        subtitleKey: 'labels.login.Small Institution Subtitle',
        trustTitleKey: 'labels.login.Designed for daily operations',
        trustTextKey: 'labels.login.Fast reliable and easy to use',
        logoUrl: 'intelligrow.png',
        heroImageUrl: 'SMALL_FINANCE_logo.png',
        features: [
          { icon: 'money-bill', labelKey: 'labels.login.Loan Management' },
          { icon: 'users', labelKey: 'labels.login.Customer Records' },
          { icon: 'calendar-check', labelKey: 'labels.login.Repayment Tracking' },
          { icon: 'file-alt', labelKey: 'labels.login.Business Reports' }
        ],
        loginWelcomeTextKey: 'labels.login.Small Institution Welcome Text',
        LoginToYourAccountKey: 'labels.login.LoginToYourAccount'
      }
    };

    return variants[type];
  }

  private normalizeType(value?: string): OrganizationType | undefined {
    const normalized = (value || '').trim().toUpperCase().replace(/[ -]/g, '_');
    if (normalized === 'NBFC') return 'NBFC';
    if (normalized === 'BANK' || normalized === 'BANKS') return 'BANK';
    if (normalized === 'MFI' || normalized === 'MICROFINANCE') return 'MFI';
    if (normalized === 'SMALL_INSTITUTION' || normalized === 'MONEY_LENDER' || normalized === 'SMALL_MONEY_LENDER') {
      return 'SMALL_INSTITUTION';
    }
    return undefined;
  }
}
