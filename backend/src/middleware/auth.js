const jwt = require('jsonwebtoken');

// Vérifie le jeton "Authorization: Bearer <token>" et place l'utilisateur dans req.utilisateur.
function authentifier(req, res, next) {
  const entete = req.headers.authorization || '';
  const [type, token] = entete.split(' ');
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentification requise' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.utilisateur = { id: payload.id, role: payload.role };
    next();
  } catch {
    res.status(401).json({ message: 'Jeton invalide ou expiré' });
  }
}

// Autorise seulement les rôles listés (à placer après authentifier).
function exigerRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.utilisateur.role)) {
      return res.status(403).json({ message: 'Accès refusé pour ce rôle' });
    }
    next();
  };
}

module.exports = { authentifier, exigerRole };
