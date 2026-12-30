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
import { Attachment } from '../common/types';
import { CreateRequestInput, RequestsService } from './requests.service';

@Controller('requests')
@UseGuards(AuthGuard, RolesGuard)
export class RequestsController {
  constructor(private requestsService: RequestsService) {}

  @Get()
  findAll(@Req() req: RequestWithUser, @Query('status') status?: string) {
    return this.requestsService.findAll(req.user, status);
  }

  @Get(':id')
  findOne(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.requestsService.findOne(req.user, id);
  }

  @Post()
  @Roles('warga', 'umkm')
  create(@Req() req: RequestWithUser, @Body() body: CreateRequestInput) {
    return this.requestsService.create(req.user, body);
  }

  @Patch(':id/verify')
  @Roles('staf', 'kades', 'admin')
  verify(@Req() req: RequestWithUser, @Param('id') id: string, @Body() body: { note?: string }) {
    return this.requestsService.verify(req.user, id, body?.note);
  }

  @Patch(':id/revision')
  @Roles('staf', 'kades', 'admin')
  requestRevision(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: { note?: string },
  ) {
    return this.requestsService.requestRevision(req.user, id, body?.note);
  }

  @Patch(':id/approve')
  @Roles('kades', 'admin')
  approve(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.requestsService.approve(req.user, id);
  }

  @Patch(':id/reject')
  @Roles('staf', 'kades', 'admin')
  reject(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: { reason?: string },
  ) {
    return this.requestsService.reject(req.user, id, body?.reason);
  }

  @Patch(':id/resubmit')
  @Roles('warga', 'umkm')
  resubmit(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: { files?: Attachment[] },
  ) {
    return this.requestsService.resubmit(req.user, id, body?.files);
  }
}
