import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import type { TradeDraft } from './normalize-trade-draft';
import { TradeDraftDto } from './trade-draft.dto';

@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('trade-draft')
  @HttpCode(HttpStatus.OK)
  createTradeDraft(@Body() dto: TradeDraftDto): Promise<TradeDraft> {
    return this.aiService.createTradeDraft(dto.text);
  }
}
