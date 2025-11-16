const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const BACKEND_BASE = process.env.BACKEND_BASE || 'http://localhost:4000';

function configurePassport() {
  passport.use(
    new GoogleStrategy(
      {
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: `${BACKEND_BASE}/auth/google/callback`,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails && profile.emails[0]?.value;
          if (!email) {
            return done(new Error('No email from Google'), undefined);
          }

          const user = await prisma.user.upsert({
            where: { email },
            update: {},
            create: { email, name: profile.displayName || undefined },
          });

          return done(null, { id: user.id, email: user.email });
        } catch (err) {
          return done(err, undefined);
        }
      }
    )
  );
}

module.exports = passport;
module.exports.configurePassport = configurePassport;



