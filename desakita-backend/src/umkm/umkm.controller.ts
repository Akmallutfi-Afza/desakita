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
import { CreateBusinessInput, CreateProductInput, UmkmService } from './umkm.service';

@Controller('umkm')
@UseGuards(AuthGuard, RolesGuard)
export class UmkmController {
  constructor(private umkmService: UmkmService) {}

  @Get('business')
  @Roles('umkm')
  getMyBusiness(@Req() req: RequestWithUser) {
    return this.umkmService.getMyBusiness(req.user);
  }

  @Post('business')
  @Roles('umkm')
  createBusiness(@Req() req: RequestWithUser, @Body() body: CreateBusinessInput) {
    return this.umkmService.createBusiness(req.user, body);
  }

  @Patch('business')
  @Roles('umkm')
  updateBusiness(@Req() req: RequestWithUser, @Body() body: CreateBusinessInput) {
    return this.umkmService.updateBusiness(req.user, body);
  }

  @Get('businesses')
  @Roles('staf', 'kades', 'admin')
  listBusinesses(@Req() req: RequestWithUser, @Query('status') status?: string) {
    return this.umkmService.listBusinesses(req.user, status);
  }

  @Patch('businesses/:id/verify')
  @Roles('staf', 'kades', 'admin')
  verifyBusiness(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: { approve?: boolean; note?: string },
  ) {
    return this.umkmService.verifyBusiness(req.user, id, body);
  }

  @Get('products')
  @Roles('umkm', 'staf', 'kades', 'admin')
  listProducts(@Req() req: RequestWithUser, @Query('businessId') businessId?: string) {
    return this.umkmService.listProducts(req.user, businessId);
  }

  @Post('products')
  @Roles('umkm')
  createProduct(@Req() req: RequestWithUser, @Body() body: CreateProductInput) {
    return this.umkmService.createProduct(req.user, body);
  }

  @Patch('products/:id')
  @Roles('umkm')
  updateProduct(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: CreateProductInput,
  ) {
    return this.umkmService.updateProduct(req.user, id, body);
  }

  @Patch('products/:id/toggle')
  @Roles('umkm')
  toggleProduct(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.umkmService.toggleProduct(req.user, id);
  }

  @Get('orders')
  @Roles('umkm', 'staf', 'kades', 'admin')
  listOrders(@Req() req: RequestWithUser) {
    return this.umkmService.listOrders(req.user);
  }

  @Patch('orders/:id/status')
  @Roles('umkm', 'staf', 'kades', 'admin')
  updateOrderStatus(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: { status?: string },
  ) {
    return this.umkmService.updateOrderStatus(req.user, id, body?.status);
  }

  @Get('chats')
  @Roles('umkm', 'staf', 'kades', 'admin')
  listChats(@Req() req: RequestWithUser) {
    return this.umkmService.listChats(req.user);
  }

  @Post('chats/:id/messages')
  @Roles('umkm')
  sendMessage(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() body: { text?: string },
  ) {
    return this.umkmService.sendMessage(req.user, id, body?.text);
  }

  @Patch('chats/:id/read')
  @Roles('umkm')
  markChatRead(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.umkmService.markChatRead(req.user, id);
  }
}
