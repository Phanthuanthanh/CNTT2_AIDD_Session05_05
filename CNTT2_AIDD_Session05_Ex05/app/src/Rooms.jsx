import useRooms from './useRooms.js';

export default function Rooms({onBookRoom}) {
  const {rooms, loading, error} = useRooms();
  if (loading) return <p role="status">Đang tải danh sách phòng...</p>;
  if (error) return <p role="alert" className="error-text">{error}</p>;
  return (
    <section aria-label="Danh sách phòng họp">
      <p className="rooms-subtitle">Chọn phòng họp phù hợp và đặt lịch nhanh chóng</p>
      {rooms.length === 0 && <p>Chưa có phòng họp.</p>}
      <div className="room-grid">
        {rooms.map((room) => (
          <article key={room.id} className="room-card">
            <div className="room-card-info">
              <h2 className="room-name">{room.name}</h2>
              <p className="room-capacity">Sức chứa: {room.capacity} người</p>
            </div>
            <button type="button" className="btn-primary room-book-btn" onClick={() => onBookRoom(room.id)}>
              Đặt phòng này
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
