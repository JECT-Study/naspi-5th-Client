import { useQuery } from '@tanstack/react-query';
import { roomQueries } from '@/apis/domains/room/room.queries';

export const useMyRooms = () => useQuery(roomQueries.mine());
