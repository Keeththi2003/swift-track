import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth-service.controller';
import { AuthService } from './auth-service.service';

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    const mockAuthService = {
      register: jest.fn().mockResolvedValue({ accessToken: 'token', user: {} }),
      login: jest.fn().mockResolvedValue({ accessToken: 'token', user: {} }),
      getProfile: jest.fn().mockResolvedValue({}),
      getAllUsers: jest.fn().mockResolvedValue([]),
      getUsersByRole: jest.fn().mockResolvedValue([]),
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = app.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
