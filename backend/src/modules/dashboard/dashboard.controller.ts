import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { Locale } from '../../common/i18n/locale.js';
import { ReqLocale } from '../../common/i18n/req-locale.decorator.js';
import { DashboardService } from './dashboard.service.js';
import {
  DashboardDiagnosesQuery,
  DashboardQuery,
  type DashboardDiagnosisPage,
  type DashboardOverview,
} from './dto/dashboard.dto.js';

/** Dashboard quản trị (docs/dashboard/api_dashboard.md S1, S2). Chỉ ADMIN (specs mục 6). */
@Controller('admin/dashboard')
@Roles('ADMIN')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  /** S1 (US-01, US-02). */
  @Get()
  overview(
    @Query() query: DashboardQuery,
    @ReqLocale() locale: Locale,
  ): Promise<DashboardOverview> {
    return this.dashboard.overview(query, new Date(), locale);
  }

  /** S2 (US-03): chi tiết chỉ số. */
  @Get('diagnoses')
  diagnoses(
    @Query() query: DashboardDiagnosesQuery,
    @ReqLocale() locale: Locale,
  ): Promise<DashboardDiagnosisPage> {
    return this.dashboard.diagnoses(query, new Date(), locale);
  }
}
