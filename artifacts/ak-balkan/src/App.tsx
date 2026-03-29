import { Switch, Route, Router as WouterRouter } from "wouter";
import Home from "@/pages/Home";
import Register from "@/pages/Register";
import Login from "@/pages/Login";
import Profil from "@/pages/Profil";
import Vertrag from "@/pages/Vertrag";
import Admin from "@/pages/Admin";
import Partner from "@/pages/Partner";
import PomocNaPutu from "@/pages/PomocNaPutu";
import Agb from "@/pages/Agb";
import Agenten from "@/pages/Agenten";
import BalkanBackground from "@/components/BalkanBackground";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/registrieren" component={Register} />
      <Route path="/anmelden" component={Login} />
      <Route path="/profil" component={Profil} />
      <Route path="/vertrag" component={Vertrag} />
      <Route path="/admin" component={Admin} />
      <Route path="/dienstleister" component={Partner} />
      <Route path="/pannendienst" component={PomocNaPutu} />
      <Route path="/agb" component={Agb} />
      <Route path="/agenten" component={Agenten} />
      <Route>
        <div style={{ textAlign: "center", padding: "50px", color: "white" }}>
          <h2>404 - Stranica nije pronađena</h2>
        </div>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <BalkanBackground />
      <div style={{ position: "relative", zIndex: 1 }}>
        <Router />
      </div>
    </WouterRouter>
  );
}

export default App;
