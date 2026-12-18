import { Dependencies, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';

@Injectable()
@Dependencies(getRepositoryToken(User))
export class UsersService {
  constructor(usersRepository) {
    this.usersRepository = usersRepository;
  }

  findByEmail(email) {
    return this.usersRepository.findOne({ where: { email } });
  }

  findById(id) {
    return this.usersRepository.findOne({ where: { id: Number(id) } });
  }

  create(data) {
    return this.usersRepository.save(this.usersRepository.create(data));
  }
}
