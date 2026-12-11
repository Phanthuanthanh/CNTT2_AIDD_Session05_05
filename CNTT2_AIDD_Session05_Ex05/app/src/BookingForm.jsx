import {useEffect, useState} from 'react';
import useRooms from './useRooms.js';

const empty = {roomId: '', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId}) {
  const {rooms, loading, error} = useRooms();
  const [form, setForm] = useState({...empty, roomId: initialRoomId == null ? '' : String(initialRoomId)});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const validRoom = rooms.some((room) => String(room.id) === form.roomId);
  useEffect(() => {
    setForm((previous) => ({...previous, roomId: initialRoomId == null ? '' : String(initialRoomId)}));
    setMessage('');
  }, [initialRoomId]);
  const field = (name) => ({
    value: form[name],
    onChange: (event) => {
      setForm((previous) => ({...previous, [name]: event.target.value}));
      setMessage('');
    },
  });
  const submit = async (event) => {
    event.preventDefault();
    if (!validRoom) return setMessage('Vui lòng chọn phòng hợp lệ.');
    if (!form.title.trim() || !form.date || !form.startTime || !form.endTime || form.endTime <= form.startTime) {
      return setMessage('Nhập đầy đủ nội dung và chọn giờ kết thúc sau giờ bắt đầu.');
    }
    setSubmitting(true);
    setMessage('');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({...form, title: form.title.trim()}),
      });
      const result = await response.json();
      setMessage(response.ok ? 'Đã đặt phòng' : result.error || 'Không thể đặt phòng.');
    } catch {
      setMessage('Không kết nối được máy chủ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <form onSubmit={submit}>
      {loading && <p role="status">Đang tải danh sách phòng...</p>}
      {error && <p role="alert" className="error-text">{error}</p>}
      {!loading && !error && rooms.length === 0 && <p>Chưa có phòng để đặt.</p>}
      {!loading && !error && initialRoomId != null && !rooms.some((room) => String(room.id) === String(initialRoomId)) && (
        <p role="alert">Phòng đã chọn không còn tồn tại. Vui lòng chọn phòng khác.</p>
      )}
      <label>Phòng <select required disabled={loading || !!error || submitting} {...field('roomId')}>
        <option value="">Chọn phòng</option>
        {rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}
      </select></label>
      <label>Nội dung <input required {...field('title')} /></label>
      <label>Ngày <input required type="date" {...field('date')} /></label>
      <label>Từ <input required type="time" {...field('startTime')} /></label>
      <label>Đến <input required type="time" {...field('endTime')} /></label>
      <button disabled={loading || !!error || !validRoom || submitting}>{submitting ? 'Đang đặt...' : 'Đặt phòng'}</button>
      <p role="status">{message}</p>
    </form>
  );
}
