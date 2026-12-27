import {
  Controller,
  Post,
  Body,
  Inject,
  Get,
  InternalServerErrorException,
  Put,
  Param,
  Delete,
  ParseIntPipe,
  Req,
  Res,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import type { Request, Response } from 'express';
import { firstValueFrom } from 'rxjs';
import {
  clearSessionCookie,
  createSessionToken,
  isSessionUser,
  readSessionToken,
  serializeSessionCookie,
  sessionTokenFromCookie,
} from './session';

function requireCustomer(request: Request) {
  const user = readSessionToken(
    sessionTokenFromCookie(request.headers.cookie),
  );
  if (!user) throw new UnauthorizedException('Please sign in to continue.');
  return user;
}

@Controller()
export class ApiGatewayController {
  constructor(
    @Inject('ORDERS_SERVICE') private readonly ordersClient: ClientProxy,
    @Inject('MENU_SERVICE') private readonly menuClient: ClientProxy,
    @Inject('PAYMENT_SERVICE') private readonly paymentClient: ClientProxy,
    @Inject('USERS_SERVICE') private readonly usersClient: ClientProxy,
  ) {}

  @Get('api/orders')
  getOrders(@Req() request: Request) {
    const user = requireCustomer(request);
    return this.ordersClient.send(
      { cmd: 'get_orders_by_customer_user_id' },
      { customerUserId: user.id },
    );
  }

  @Get('api/orders/me')
  getMyOrders(@Req() request: Request) {
    return this.getOrders(request);
  }

  @Get('api/orders/:id')
  getOrderById(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: Request,
  ) {
    const user = requireCustomer(request);
    return this.ordersClient.send(
      { cmd: 'get_order_by_customer_user_id' },
      { id, customerUserId: user.id },
    );
  }

  @Post('api/orders/create')
  createOrder(@Body() data: any, @Req() request: Request) {
    const user = requireCustomer(request);
    return this.ordersClient.send(
      { cmd: 'create_order' },
      { ...data, customerUserId: user.id },
    );
  }

  // Kitchen management endpoints
  @Get('api/kitchen/menu')
  getMenu() {
    return this.menuClient.send({ cmd: 'get_menu' }, {});
  }

  @Post('api/kitchen/menu')
  addOrUpdateMenuItem(@Body() data: any) {
    return this.menuClient.send({ cmd: 'update_menu_item' }, data);
  }

  @Post('menu')
  addMenuItem(@Body() data: any) {
    return this.menuClient.send({ cmd: 'add_menu_item' }, data);
  }

  @Put('api/kitchen/order/:orderId/start')
  startPreparing(@Param('orderId') orderId: string) {
    return this.menuClient.send(
      { cmd: 'start_preparing' },
      { orderId: Number(orderId) },
    );
  }

  @Put('api/kitchen/order/:orderId/ready')
  markReady(@Param('orderId') orderId: string) {
    return this.menuClient.send(
      { cmd: 'mark_ready' },
      { orderId: Number(orderId) },
    );
  }

  // Payment management endpoints

  @Post('api/payments')
  processPayment(
    @Body()
    data: {
      orderId: number;
      amount: number;
      method: string;
      transactionId?: string;
    },
  ) {
    return this.paymentClient.send({ cmd: 'process_payment' }, data);
  }

  @Get('api/payments/:orderId')
  async getPayment(
    @Param('orderId', ParseIntPipe) orderId: number,
    @Req() request: Request,
  ) {
    const user = requireCustomer(request);
    const order = await firstValueFrom(
      this.ordersClient.send(
        { cmd: 'get_order_by_customer_user_id' },
        { id: orderId, customerUserId: user.id },
      ),
    );
    if (!order) throw new NotFoundException('Order not found.');
    return this.paymentClient.send(
      { cmd: 'get_payment' },
      { orderId },
    );
  }

  // POST /api/invoices → create invoice for a payment
  @Post('api/invoices')
  createInvoice(
    @Body() data: { paymentId: number; number: string; details?: string },
  ) {
    return this.paymentClient.send({ cmd: 'create_invoice' }, data);
  }

  // User management endpoints

  @Post('api/register')
  registerUser(@Body() data: any) {
    return this.usersClient.send({ cmd: 'create_user' }, data);
  }
  @Post('api/login')
  async loginUser(
    @Body() data: any,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await firstValueFrom(
      this.usersClient.send({ cmd: 'login_user' }, data),
    );
    if (result?.success && !isSessionUser(result.user))
      throw new InternalServerErrorException(
        'User service returned an invalid login profile.',
      );
    if (result?.success) {
      response.setHeader(
        'Set-Cookie',
        serializeSessionCookie(createSessionToken(result.user)),
      );
    }
    return result;
  }

  @Get('api/session')
  getSession(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = readSessionToken(
      sessionTokenFromCookie(request.headers.cookie),
    );
    if (!user) throw new UnauthorizedException('Please sign in to continue.');
    return { user };
  }

  @Post('api/logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.setHeader('Set-Cookie', clearSessionCookie());
    return { success: true, message: 'Logged out' };
  }

  @Put('api/users/:id')
  updateUser(@Param('id') id: string, @Body() data: any) {
    return this.usersClient.send({ cmd: 'update_user' }, { id, data });
  }

  @Delete('api/users/:id')
  deleteUser(@Param('id') id: string) {
    return this.usersClient.send({ cmd: 'delete_user' }, { id });
  }

  @Get('api/users/:id')
  getUserById(@Param('id') id: string) {
    return this.usersClient.send({ cmd: 'get_user' }, { id });
  }

  @Get('test-order')
  testOrder(@Req() request: Request) {
    return this.getOrders(request);
  }

  @Get('test-menu')
  async testMenu() {
    const response = await firstValueFrom(
      this.menuClient.send({ cmd: 'get_menu' }, {}),
    );
    return response;
  }

  @Get('test-payment')
  async testPayment() {
    const response = await firstValueFrom(
      this.paymentClient.send({ cmd: 'get_payment' }, {}),
    );
    return response;
  }
}
