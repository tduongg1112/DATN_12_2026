import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

/**
 * Mô-đun thứ 5 (TD-08): không có entity, chỉ chạy truy vấn tổng hợp chỉ đọc qua `DataSource`.
 * Không mô-đun nào import `dashboard`.
 */
@Module({
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
