import { Test, TestingModule } from '@nestjs/testing';
import { DriverController } from './driver-service.controller';
import { DriverService } from './driver-service.service';

describe('DriverController', () => {
  let controller: DriverController;

  const mockDriverService = {
    registerDriver: jest.fn().mockResolvedValue({ id: '1', status: 'OFFLINE' }),
    getDriverById: jest.fn().mockResolvedValue({ id: '1' }),
    getDriverByUserId: jest.fn().mockResolvedValue({ id: '1' }),
    getAllDrivers: jest.fn().mockResolvedValue([]),
    getAvailableDrivers: jest.fn().mockResolvedValue([]),
    updateDriverStatus: jest.fn().mockResolvedValue({ id: '1', status: 'AVAILABLE' }),
    updateDriverLocation: jest.fn().mockResolvedValue({ id: '1' }),
    assignDriver: jest.fn().mockResolvedValue({ id: 'a1', status: 'ASSIGNED' }),
    getDriverAssignments: jest.fn().mockResolvedValue([]),
    getActiveAssignments: jest.fn().mockResolvedValue([]),
    getAssignmentById: jest.fn().mockResolvedValue({ id: 'a1' }),
    updateAssignmentStatus: jest.fn().mockResolvedValue({ id: 'a1', status: 'ACCEPTED' }),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [DriverController],
      providers: [{ provide: DriverService, useValue: mockDriverService }],
    }).compile();

    controller = app.get<DriverController>(DriverController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should register a driver', async () => {
    const dto = { userId: 'u1', fullName: 'John', phone: '123', vehicleNumber: 'V1' };
    const result = await controller.register(dto);
    expect(result.status).toBe('OFFLINE');
  });

  it('should get available drivers', async () => {
    const result = await controller.getAvailable();
    expect(Array.isArray(result)).toBe(true);
  });
});
