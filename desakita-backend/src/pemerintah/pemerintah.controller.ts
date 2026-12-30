import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import { RequestWithUser } from '../common/request';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import {
  AgendaInput,
  BudgetInput,
  NewsInput,
  PemerintahService,
  ResidentInput,
} from './pemerintah.service';

@Controller('budgets')
@UseGuards(AuthGuard, RolesGuard)
export class BudgetsController {
  constructor(private pemerintahService: PemerintahService) {}

  @Get()
  @Roles('admin', 'staf', 'kades')
  listBudgets() {
    return this.pemerintahService.listBudgets();
  }

  @Post()
  @Roles('admin', 'staf')
  createBudget(@Req() req: RequestWithUser, @Body() body: BudgetInput) {
    return this.pemerintahService.createBudget(req.user, body);
  }

  @Patch(':period')
  @Roles('admin', 'staf')
  saveBudget(
    @Req() req: RequestWithUser,
    @Param('period') period: string,
    @Body() body: BudgetInput,
  ) {
    return this.pemerintahService.saveBudget(req.user, period, body);
  }

  @Patch(':period/submit')
  @Roles('admin', 'staf')
  submitBudget(@Req() req: RequestWithUser, @Param('period') period: string) {
    return this.pemerintahService.submitBudget(req.user, period);
  }

  @Patch(':period/decide')
  @Roles('kades')
  decideBudget(
    @Req() req: RequestWithUser,
    @Param('period') period: string,
    @Body() body: { approve?: boolean; note?: string },
  ) {
    return this.pemerintahService.decideBudget(req.user, period, body);
  }
}

@Controller('news')
@UseGuards(AuthGuard, RolesGuard)
export class NewsController {
  constructor(private pemerintahService: PemerintahService) {}

  @Get()
  @Roles('admin', 'staf', 'kades')
  listNews(@Query('status') status?: string) {
    return this.pemerintahService.listNews(status);
  }

  @Post()
  @Roles('admin', 'staf')
  createNews(@Req() req: RequestWithUser, @Body() body: NewsInput) {
    return this.pemerintahService.createNews(req.user, body);
  }

  @Patch(':id')
  @Roles('admin', 'staf')
  updateNews(@Param('id') id: string, @Body() body: NewsInput) {
    return this.pemerintahService.updateNews(id, body);
  }

  @Patch(':id/status')
  @Roles('admin', 'staf')
  updateNewsStatus(@Param('id') id: string, @Body() body: { status?: string }) {
    return this.pemerintahService.updateNewsStatus(id, body?.status);
  }

  @Delete(':id')
  @Roles('admin', 'staf')
  deleteNews(@Param('id') id: string) {
    return this.pemerintahService.deleteNews(id);
  }
}

@Controller('agendas')
@UseGuards(AuthGuard, RolesGuard)
export class AgendasController {
  constructor(private pemerintahService: PemerintahService) {}

  @Get()
  @Roles('admin', 'staf', 'kades')
  listAgendas() {
    return this.pemerintahService.listAgendas();
  }

  @Post()
  @Roles('admin', 'staf')
  createAgenda(@Body() body: AgendaInput) {
    return this.pemerintahService.createAgenda(body);
  }

  @Patch(':id')
  @Roles('admin', 'staf')
  updateAgenda(@Param('id') id: string, @Body() body: AgendaInput) {
    return this.pemerintahService.updateAgenda(id, body);
  }

  @Delete(':id')
  @Roles('admin', 'staf')
  deleteAgenda(@Param('id') id: string) {
    return this.pemerintahService.deleteAgenda(id);
  }
}

@Controller('residents')
@UseGuards(AuthGuard, RolesGuard)
export class ResidentsController {
  constructor(private pemerintahService: PemerintahService) {}

  @Get()
  @Roles('admin', 'staf', 'kades')
  listResidents(@Query('search') search?: string) {
    return this.pemerintahService.listResidents(search);
  }

  @Post()
  @Roles('admin', 'staf')
  createResident(@Body() body: ResidentInput) {
    return this.pemerintahService.createResident(body);
  }
}

@Controller('pemerintah')
@UseGuards(AuthGuard, RolesGuard)
export class PemerintahController {
  constructor(private pemerintahService: PemerintahService) {}

  @Get('dashboard')
  @Roles('admin', 'staf', 'kades')
  getDashboard() {
    return this.pemerintahService.getDashboard();
  }
}
