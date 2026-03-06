import { Test, TestingModule } from '@nestjs/testing';
import { NotificationController } from './notification-service.controller';
import { NotificationService } from './notification-service.service';

describe('NotificationController', () => {
  let controller: NotificationController;

  const mockNotificationService = {
    createNotification: jest.fn(),
    getNotificationById: jest.fn(),
    getNotificationsByUser: jest.fn(),
    getUnreadCount: jest.fn(),
    markAsRead: jest.fn(),
    markAllAsRead: jest.fn(),
    getAllNotifications: jest.fn(),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [NotificationController],
      providers: [
        { provide: NotificationService, useValue: mockNotificationService },
      ],
    }).compile();

    controller = app.get<NotificationController>(NotificationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should get all notifications', async () => {
    mockNotificationService.getAllNotifications.mockResolvedValue([]);
    const result = await controller.getAllNotifications();
    expect(result).toEqual([]);
  });

  it('should get notifications by user', async () => {
    mockNotificationService.getNotificationsByUser.mockResolvedValue([]);
    const result = await controller.getNotificationsByUser('user-1');
    expect(result).toEqual([]);
  });

  it('should get unread count', async () => {
    mockNotificationService.getUnreadCount.mockResolvedValue({ count: 5 });
    const result = await controller.getUnreadCount('user-1');
    expect(result).toEqual({ count: 5 });
  });
});
