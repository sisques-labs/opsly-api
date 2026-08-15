import { UserNameValueObject } from './user-name.vo';

describe('UserNameValueObject', () => {
  it('accepts a valid non-empty name', () => {
    const vo = new UserNameValueObject('Jane Doe');

    expect(vo.value).toBe('Jane Doe');
  });

  it('trims surrounding whitespace', () => {
    const vo = new UserNameValueObject('  Jane Doe  ');

    expect(vo.value).toBe('Jane Doe');
  });

  it('rejects an empty name', () => {
    expect(() => new UserNameValueObject('')).toThrow();
  });

  it('rejects a name that is only whitespace', () => {
    expect(() => new UserNameValueObject('   ')).toThrow();
  });

  it('rejects a name longer than 120 characters', () => {
    expect(() => new UserNameValueObject('a'.repeat(121))).toThrow();
  });
});
