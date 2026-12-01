import { createContext, useState } from 'react';
import { UserContextType } from './types';

export const UserContext = createContext<UserContextType>({
  firstName: null,
  lastName: null,
  username: null,
  email: null,
  setUserFirstName: () => {},
  setUserLastName: () => {},
  setUserUsername: () => {},
  setUserEmail: () => {},
});

export const UserContextProvider = ({ children }: { children: React.ReactNode }) => {
  const [firstName, setFirstName] = useState<string | null>(null);
  const [lastName, setLastName] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  const setUserFirstName = (name: string) => {
    setFirstName(name);
  };

  const setUserLastName = (name: string) => {
    setLastName(name);
  };

  const setUserUsername = (name: string) => {
    setUsername(name);
  };

  const setUserEmail = (mail: string) => {
    setEmail(mail);
  };

  const value: UserContextType = {
    firstName: firstName,
    lastName: lastName,
    username: username,
    email: email,
    setUserFirstName: setUserFirstName,
    setUserLastName: setUserLastName,
    setUserUsername: setUserUsername,
    setUserEmail: setUserEmail,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
