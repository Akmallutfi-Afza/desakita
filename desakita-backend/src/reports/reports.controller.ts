import {
  Body,
  Controller,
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
import { CreateReportInput, ReportsService, RespondReportInput } from './reports.service';

@Controller('reports')
@UseGuards(AuthGuard, RolesGuard)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get()
  findAll(@Req() req: RequestWithUser, @Query('status') status?: string) {
    return this.reportsService.findAll(req.user, status);
  }

  @Get(':id')
  findOne(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.reportsService.findOne(req.user, id);
  }

  @Post()
  @Roles('warga', 'umkm')
  create(@Req() req: RequestWithUser, @Body() body: CreateReportInput) {
    return this.reportsService.create(req.user, body);
  }

  @Patch(':id/forward')
  @Roles('staf', 'kades', 'admin')
  forward(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: { unit?: string },
  ) {
    return this.reportsService.forward(req.user, id, body?.unit);
  }

  @Patch(':id/respond')
  @Roles('staf', 'kades', 'admin')
  respond(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: RespondReportInput,
  ) {
    return this.reportsService.respond(req.user, id, body);
  }
}
