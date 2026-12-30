import { Module } from '@nestjs/common';
import {
  AgendasController,
  BudgetsController,
  NewsController,
  PemerintahController,
  ResidentsController,
} from './pemerintah.controller';
import { PemerintahService } from './pemerintah.service';

@Module({
  controllers: [
    BudgetsController,
    NewsController,
    AgendasController,
    ResidentsController,
    PemerintahController,
  ],
  providers: [PemerintahService],
})
export class PemerintahModule {}
