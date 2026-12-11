import {useEffect, useState} from 'react';

export default function useRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/rooms', {signal: controller.signal})
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng. Vui lòng thử lại.');
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Dữ liệu phòng không hợp lệ.');
        setRooms(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);
  return {rooms, loading, error};
}
