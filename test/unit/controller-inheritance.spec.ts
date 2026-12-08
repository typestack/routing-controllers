import { MetadataBuilder } from '../../src/metadata-builder/MetadataBuilder';
import { Controller, getMetadataArgsStorage, Post } from '../../src';

describe('controller inheritance', () => {
  it('should build empty meta for empty set', () => {
    // Reset storage
    getMetadataArgsStorage().reset();
    const metadataBuilder = new MetadataBuilder({});
    const meta = metadataBuilder.buildControllerMetadata([]);

    expect(meta.length).toBe(0);
  });

  it('should build meta if the only derivative controller is given', () => {
    // Reset storage
    getMetadataArgsStorage().reset();

    // Persist storage from decorators
    abstract class AbstractControllerTemplate {
      @Post()
      public create() {}
    }

    @Controller(`/derivative`)
    class DerivativeController extends AbstractControllerTemplate {}

    @Controller(`/derivative2`)
    class DerivativeController2 extends AbstractControllerTemplate {}

    @Controller(`/autonomous`)
    class AutonomousController {
      @Post()
      public create() {}
    }

    // Build controllers
    const metadataBuilder = new MetadataBuilder({});
    const meta = metadataBuilder.buildControllerMetadata([DerivativeController]);
    const storage = getMetadataArgsStorage();

    expect(storage.controllers[0].target).toBe(DerivativeController);
    expect(storage.controllers[0].route).toBe('/derivative');
    expect(storage.controllers[1].target).toBe(DerivativeController2);
    expect(storage.controllers[1].route).toBe('/derivative2');
    expect(storage.controllers[2].target).toBe(AutonomousController);
    expect(storage.controllers[2].route).toBe('/autonomous');

    expect(storage.actions[0].target).toBe(AbstractControllerTemplate);
    expect(storage.actions[0].type).toBe('post');
    expect(storage.actions[0].method).toBe('create');
    expect(storage.actions[1].target).toBe(AutonomousController);
    expect(storage.actions[1].type).toBe('post');
    expect(storage.actions[1].method).toBe('create');

    expect(meta.length).toBe(1);
    expect(meta[0].route).toBe('/derivative');
    expect(meta[0].actions.length).toBe(1);

    expect(meta[0].actions[0].method).toBe('create');
    expect(meta[0].actions[0].type).toBe('post');
  });

  it('should build meta if the only autonomous controller is given', () => {
    getMetadataArgsStorage().reset();

    // Persist storage from decorators
    abstract class AbstractControllerTemplate {
      @Post()
      public create() {}
    }

    @Controller(`/derivative`)
    class DerivativeController extends AbstractControllerTemplate {}

    @Controller(`/autonomous`)
    class AutonomousController {
      @Post()
      public create() {}
    }

    // Build controllers
    const metadataBuilder = new MetadataBuilder({});
    const meta = metadataBuilder.buildControllerMetadata([AutonomousController]);
    const storage = getMetadataArgsStorage();

    expect(storage.controllers[0].target).toBe(DerivativeController);
    expect(storage.controllers[0].route).toBe('/derivative');
    expect(storage.controllers[1].target).toBe(AutonomousController);
    expect(storage.controllers[1].route).toBe('/autonomous');
    expect(storage.actions[0].target).toBe(AbstractControllerTemplate);
    expect(storage.actions[0].type).toBe('post');
    expect(storage.actions[0].method).toBe('create');
    expect(storage.actions[1].target).toBe(AutonomousController);
    expect(storage.actions[1].type).toBe('post');
    expect(storage.actions[1].method).toBe('create');

    expect(meta.length).toBe(1);
    expect(meta[0].route).toBe('/autonomous');
    expect(meta[0].actions.length).toBe(1);

    expect(meta[0].actions[0].method).toBe('create');
    expect(meta[0].actions[0].type).toBe('post');
  });

  it('should build meta both when autonomous and derivative controllers are given', () => {
    getMetadataArgsStorage().reset();

    // Persist storage from decorators
    abstract class AbstractControllerTemplate {
      @Post()
      public create() {}
    }

    @Controller(`/derivative`)
    class DerivativeController extends AbstractControllerTemplate {}

    @Controller(`/autonomous`)
    class AutonomousController {
      @Post()
      public create() {}
    }

    // Build controllers
    const metadataBuilder = new MetadataBuilder({});
    const meta = metadataBuilder.buildControllerMetadata();
    const storage = getMetadataArgsStorage();

    expect(storage.controllers[0].target).toBe(DerivativeController);
    expect(storage.controllers[0].route).toBe('/derivative');
    expect(storage.controllers[1].target).toBe(AutonomousController);
    expect(storage.controllers[1].route).toBe('/autonomous');
    expect(storage.actions[0].target).toBe(AbstractControllerTemplate);
    expect(storage.actions[0].type).toBe('post');
    expect(storage.actions[0].method).toBe('create');
    expect(storage.actions[1].target).toBe(AutonomousController);
    expect(storage.actions[1].type).toBe('post');
    expect(storage.actions[1].method).toBe('create');

    expect(meta.length).toBe(2);
    expect(meta[0].actions.length).toBe(1);
    expect(meta[1].actions.length).toBe(1);

    expect(meta[0].actions[0].method).toBe('create');
    expect(meta[0].actions[0].type).toBe('post');
    expect(meta[1].actions[0].method).toBe('create');
    expect(meta[1].actions[0].type).toBe('post');
  });
});
