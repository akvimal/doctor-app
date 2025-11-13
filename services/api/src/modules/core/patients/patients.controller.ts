import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { Roles } from '@/common/decorators/roles.decorator';

@ApiTags('patients')
@ApiBearerAuth('JWT-auth')
@Controller('patients')
export class PatientsController {
  constructor(private patientsService: PatientsService) {}

  @Get()
  @Roles('DOCTOR', 'RECEPTIONIST', 'ADMIN')
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.patientsService.findAll(page, limit);
  }

  @Get(':id')
  @Roles('DOCTOR', 'RECEPTIONIST', 'ADMIN')
  findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id);
  }

  @Post()
  @Roles('DOCTOR', 'RECEPTIONIST', 'ADMIN')
  create(@Body() createPatientDto: any) {
    return this.patientsService.create(createPatientDto);
  }

  @Put(':id')
  @Roles('DOCTOR', 'RECEPTIONIST', 'ADMIN')
  update(@Param('id') id: string, @Body() updatePatientDto: any) {
    return this.patientsService.update(id, updatePatientDto);
  }

  @Delete(':id')
  @Roles('DOCTOR', 'ADMIN')
  remove(@Param('id') id: string) {
    return this.patientsService.remove(id);
  }
}
