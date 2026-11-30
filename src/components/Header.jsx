
function Header({ onLogout }) {
  return (
    <header className="header">
      <h1>PeTrade Journey</h1>
      <p>Trading Journal & Performance Tracker</p>

      {onLogout && (
        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#tambah-trade">Tambah Trade</a>
          <a href="#riwayat">Riwayat Trading</a>
          <button className="btn-secondary" type="button" onClick={onLogout}>Keluar</button>
        </nav>
      )}
    </header>
  );
}

export default Header;
