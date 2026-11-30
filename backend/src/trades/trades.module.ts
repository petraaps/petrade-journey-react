import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TradesService } from './trades.service';
import { TradesController } from './trades.controller';

@Module({
  imports: [AuthModule],
  controllers: [TradesController],
  providers: [TradesService],
})
export class TradesModule {}
