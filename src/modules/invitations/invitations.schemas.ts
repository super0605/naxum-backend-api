import { z } from 'zod';

export const createInvitationSchema = z.object({
  body: z.object({
    inviteePhone: z.string().min(7, 'Phone number must be at least 7 characters').max(20, 'Phone number too long'),
    inviteeName: z.string().min(1, 'Name must not be empty').max(100, 'Name too long').optional(),
  }),
});

export const checkInvitationStatusSchema = z.object({
  body: z.object({
    phoneNumbers: z.array(z.string().min(7).max(20)).min(1, 'At least one phone number is required').max(100, 'Too many phone numbers'),
  }),
});

export const acceptInvitationSchema = z.object({
  body: z.object({
    token: z.string().min(10, 'Token is required'),
  }),
});

export const declineInvitationSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Invitation ID is required'),
  }),
});
