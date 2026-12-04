import {User} from './user.entity';
import {Injectable} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';

@Injectable()
export class UsersService {
    constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}

    findById(id :string){
        return this.repo.findOne({where: {id}})
    }

    findByEmail(email :string){
        return this.repo.findOne({where: {email}})
    }

    findByEmailWithSecrets(email: string) {
        return this.repo
        .createQueryBuilder('u')
        .addSelect(['u.passwordHash', 'u.otpHash', 'u.otpExpiresAt'])
        .where('u.email = :email', { email })
        .getOne();
    }

    create(data :Partial<User>){
        return this.repo.save(this.repo.create(data));
    }

    update(id: string, data: Partial<User>) {
    return this.repo.update(id, data);
  }
}