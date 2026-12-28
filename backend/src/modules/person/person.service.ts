const repo = require("./person.repository");
const relationshipRepo = require("../relationship/relationship.repository");
const AppError = require("../../shared/errors/AppError");

function assertCoherentDates(birthDate: any, deathDate: any) {
  if (!birthDate || !deathDate) return;
  const birth = new Date(birthDate);
  const death = new Date(deathDate);
  if (Number.isNaN(birth.getTime()) || Number.isNaN(death.getTime())) {
    throw new AppError(400, "Invalid date", "VALIDATION_ERROR");
  }
  if (death < birth) {
    throw new AppError(
      400,
      "Death date cannot be before birth date",
      "INVALID_DATES"
    );
  }
}

module.exports = {
  async getAll(treeId: string) {
    return repo.findAll(treeId);
  },

  async getOne(id: string) {
    const person = await repo.findById(id);
    if (!person) {
      throw new AppError(404, "Person not found", "NOT_FOUND");
    }
    return person;
  },

  async create(dto: any) {
    const { tree_id: _ignored, ...safe } = dto || {};
    assertCoherentDates(safe.birth_date, safe.death_date);
    return repo.create({ ...safe, tree_id: dto.tree_id });
  },

  async update(id: string, dto: any) {
    const person = await repo.findById(id);
    if (!person) {
      throw new AppError(404, "Person not found", "NOT_FOUND");
    }

    // Never allow moving a person across trees
    const { tree_id: _ignored, ...safe } = dto;
    const birth = safe.birth_date !== undefined ? safe.birth_date : person.birth_date;
    const death = safe.death_date !== undefined ? safe.death_date : person.death_date;
    assertCoherentDates(birth, death);
    return repo.update(id, safe);
  },

  async updatePosition(id: string, position: { x: number; y: number }) {
    const person = await repo.findById(id);
    if (!person) {
      throw new AppError(404, "Person not found", "NOT_FOUND");
    }
    return repo.updatePosition(id, position);
  },

  async remove(id: string) {
    const person = await repo.findById(id);
    if (!person) {
      throw new AppError(404, "Person not found", "NOT_FOUND");
    }

    await relationshipRepo.deleteByPerson(id);
    await repo.delete(id);
    return { deleted: true, id };
  },

  async search(treeId: string, query: string) {
    return repo.search(treeId, query);
  },
};
