import { Controller, Get, Param, Query } from '@nestjs/common';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import type { Locale } from '../../../common/i18n/locale.js';
import { ReqLocale } from '../../../common/i18n/req-locale.decorator.js';
import {
  DiseaseIdParam,
  ListDiseasesQuery,
  type CropSummary,
  type DiseaseCard,
  type DiseaseDetail,
  type Page,
} from './dto/library.dto.js';
import { LibraryService } from './library.service.js';

/**
 * Thư viện bệnh, chỉ đọc (docs/disease_library/api_disease_library.md, L1 → L3).
 * USER và ADMIN (ADMIN kế thừa USER, OQ-22). Dữ liệu danh mục dùng chung, không có
 * kiểm tra sở hữu.
 */
@Controller()
@Roles('USER')
export class LibraryController {
  constructor(private readonly library: LibraryService) {}

  /** L1 (BR-05). */
  @Get('crops')
  listCrops(@ReqLocale() locale: Locale): Promise<CropSummary[]> {
    return this.library.listCrops(locale);
  }

  /** L2 (US-01, US-02). */
  @Get('diseases')
  listDiseases(
    @Query() query: ListDiseasesQuery,
    @ReqLocale() locale: Locale,
  ): Promise<Page<DiseaseCard>> {
    return this.library.listDiseases(query, locale);
  }

  /** L3 (US-03). */
  @Get('diseases/:id')
  getDisease(
    @Param() params: DiseaseIdParam,
    @ReqLocale() locale: Locale,
  ): Promise<DiseaseDetail> {
    return this.library.getDisease(params.id, locale);
  }
}
