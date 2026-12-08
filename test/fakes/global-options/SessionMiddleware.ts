import { randomUUID } from 'crypto';
import { ExpressMiddlewareInterface } from '../../../src/driver/express/ExpressMiddlewareInterface';
import session from 'express-session';

export class SessionMiddleware implements ExpressMiddlewareInterface {
  private static readonly koaSessionCookie = 'koa.sid';
  private static readonly koaSessions = new Map<string, Record<string, any>>();

  private expSession = session({
    secret: '19majkel94_helps_pleerock',
    resave: false,
    saveUninitialized: true,
  });

  public use(requestOrContext: any, responseOrNext: any, next?: (err?: any) => any): any {
    if (next) {
      return this.expSession(requestOrContext, responseOrNext, next);
    }

    const koaSessions = SessionMiddleware.koaSessions;
    const knownSid = requestOrContext.cookies.get(SessionMiddleware.koaSessionCookie);
    const sid = knownSid && koaSessions.has(knownSid) ? knownSid : randomUUID();

    if (!koaSessions.has(sid)) {
      koaSessions.set(sid, {});
      requestOrContext.cookies.set(SessionMiddleware.koaSessionCookie, sid, { httpOnly: true });
    }

    requestOrContext.session = koaSessions.get(sid);
    return responseOrNext();
  }
}
