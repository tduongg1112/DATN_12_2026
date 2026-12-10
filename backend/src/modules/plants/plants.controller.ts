import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import type { AuthUser } from '../../common/auth/auth-user.js';
import type { Locale } from '../../common/i18n/locale.js';
import { ReqLocale } from '../../common/i18n/req-locale.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import {
  CreatePlantDto,
  CreatePlantLogDto,
  CreateReminderDto,
  ListPlantsQuery,
  PlantIdParam,
  PlantLogParam,
  PlantReminderParam,
  SuggestedRemindersDto,
  UpdatePlantDto,
  UpdatePlantLogDto,
  UpdatePlantStatusDto,
  UpdateReminderDto,
  type PlantDetail,
  type PlantLogView,
  type PlantsPage,
  type ReminderSuggestion,
  type ReminderView,
} from './dto/plant.dto.js';
import {
  PlantAvatarInterceptor,
  PlantLogImageInterceptor,
} from './plant-upload.interceptor.js';
import type { UploadedImageFile } from '../../common/storage/image-upload.interceptor.js';
import { PlantsService } from './plants.service.js';

/**
 * Cây trồng của tôi (docs/my_plants/api_my_plants.md P1 → P9, R1 → R4). USER và ADMIN (OQ-22);
 * mỗi người chỉ thao tác trên cây của mình (BR-13).
 */
@Controller('plants')
@Roles('USER')
export class PlantsController {
  constructor(private readonly plants: PlantsService) {}

  /** P1 (US-01). */
  @Get()
  list(
    @CurrentUser() user: AuthUser,
    @Query() query: ListPlantsQuery,
    @ReqLocale() locale: Locale,
  ): Promise<PlantsPage> {
    return this.plants.list(user.id, query.page, query.pageSize, locale);
  }

  /** P2 (US-02). */
  @Post()
  @UseInterceptors(PlantAvatarInterceptor)
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreatePlantDto,
    @ReqLocale() locale: Locale,
    @UploadedFile() avatar?: UploadedImageFile,
  ): Promise<{ plant: PlantDetail; suggestions: ReminderSuggestion[] }> {
    return this.plants.create(user.id, dto, avatar?.buffer, locale);
  }

  /** P3 (US-03). */
  @Get(':id')
  getOne(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantIdParam,
    @ReqLocale() locale: Locale,
  ): Promise<PlantDetail> {
    return this.plants.getDetail(user.id, params.id, locale);
  }

  /** P4 (US-07). */
  @Patch(':id')
  @UseInterceptors(PlantAvatarInterceptor)
  update(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantIdParam,
    @Body() dto: UpdatePlantDto,
    @ReqLocale() locale: Locale,
    @UploadedFile() avatar?: UploadedImageFile,
  ): Promise<PlantDetail> {
    return this.plants.update(user.id, params.id, dto, avatar?.buffer, locale);
  }

  /** P5 (US-08). */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantIdParam,
  ): Promise<void> {
    return this.plants.remove(user.id, params.id);
  }

  /** P6 (US-05). */
  @Post(':id/status')
  @HttpCode(HttpStatus.OK)
  changeStatus(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantIdParam,
    @Body() dto: UpdatePlantStatusDto,
    @ReqLocale() locale: Locale,
  ): Promise<PlantDetail> {
    return this.plants.changeStatus(user.id, params.id, dto.status, locale);
  }

  /** R1 (US-09, OQ-83): "Đặt lịch nhắc" vào ngày giờ chọn, kèm loại và ghi chú. */
  @Post(':id/reminders')
  createReminder(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantIdParam,
    @Body() dto: CreateReminderDto,
  ): Promise<ReminderView> {
    return this.plants.createReminder(user.id, params.id, dto);
  }

  /** R3 (US-13, OQ-117): sửa lịch nhắc đang bật. */
  @Patch(':id/reminders/:reminderId')
  updateReminder(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantReminderParam,
    @Body() dto: UpdateReminderDto,
  ): Promise<ReminderView> {
    return this.plants.updateReminder(
      user.id,
      params.id,
      params.reminderId,
      dto,
    );
  }

  /** R4 (US-13, OQ-117): xoá lịch nhắc. */
  @Delete(':id/reminders/:reminderId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeReminder(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantReminderParam,
  ): Promise<void> {
    return this.plants.removeReminder(user.id, params.id, params.reminderId);
  }

  /** R2 (US-11): tạo các nhắc gợi ý đã xác nhận. */
  @Post(':id/reminders/suggested')
  createSuggested(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantIdParam,
    @Body() dto: SuggestedRemindersDto,
  ): Promise<ReminderView[]> {
    return this.plants.createSuggestedReminders(user.id, params.id, dto.types);
  }

  /** P7 (US-06). */
  @Post(':id/logs')
  @UseInterceptors(PlantLogImageInterceptor)
  addLog(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantIdParam,
    @Body() dto: CreatePlantLogDto,
    @UploadedFile() image?: UploadedImageFile,
  ): Promise<PlantLogView> {
    return this.plants.addLog(user.id, params.id, dto, image?.buffer);
  }

  /** P8 (US-14, OQ-117): sửa ghi chú chăm sóc. */
  @Patch(':id/logs/:logId')
  @UseInterceptors(PlantLogImageInterceptor)
  updateLog(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantLogParam,
    @Body() dto: UpdatePlantLogDto,
    @UploadedFile() image?: UploadedImageFile,
  ): Promise<PlantLogView> {
    return this.plants.updateLog(
      user.id,
      params.id,
      params.logId,
      dto,
      image?.buffer,
    );
  }

  /** P9 (US-14, OQ-117): xoá ghi chú chăm sóc. */
  @Delete(':id/logs/:logId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeLog(
    @CurrentUser() user: AuthUser,
    @Param() params: PlantLogParam,
  ): Promise<void> {
    return this.plants.removeLog(user.id, params.id, params.logId);
  }
}
